import io
import math
import os
import re
import uuid
from datetime import date, datetime
from pathlib import Path

from flask import current_app, jsonify, request, send_from_directory
from PIL import Image, UnidentifiedImageError
from sqlalchemy import or_
from werkzeug.utils import secure_filename

from extensions import db
from models import (
    ALLOWED_CATEGORIES,
    ALLOWED_REPORT_TYPES,
    ALLOWED_STATUSES,
    Item,
    normalize_category,
)
from . import item_bp

EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$")
PHONE_REGEX = re.compile(r"^[0-9+\-\s()]{7,20}$")


def _allowed_extension(filename: str) -> bool:
    if not filename or "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[1].lower()
    return ext in current_app.config["ALLOWED_EXTENSIONS"]


def _cloudinary_is_configured() -> bool:
    if current_app.config.get("CLOUDINARY_URL"):
        return True
    return bool(
        current_app.config.get("CLOUDINARY_CLOUD_NAME")
        and current_app.config.get("CLOUDINARY_API_KEY")
        and current_app.config.get("CLOUDINARY_API_SECRET")
    )


def _upload_to_cloudinary(raw_bytes: bytes, public_id: str) -> str:
    """Upload validated image bytes to Cloudinary and return the permanent HTTPS URL."""
    import cloudinary
    import cloudinary.uploader

    if current_app.config.get("CLOUDINARY_URL"):
        cloudinary.config(cloudinary_url=current_app.config["CLOUDINARY_URL"], secure=True)
    else:
        cloudinary.config(
            cloud_name=current_app.config["CLOUDINARY_CLOUD_NAME"],
            api_key=current_app.config["CLOUDINARY_API_KEY"],
            api_secret=current_app.config["CLOUDINARY_API_SECRET"],
            secure=True,
        )

    result = cloudinary.uploader.upload(
        io.BytesIO(raw_bytes),
        folder="findback",
        public_id=public_id,
        resource_type="image",
        overwrite=False,
    )
    secure_url = result.get("secure_url")
    if not secure_url:
        raise RuntimeError("Cloudinary did not return a secure_url.")
    return secure_url


def _save_validated_image(file_storage) -> tuple[str | None, str | None]:
    """Validate and save an uploaded image securely. Returns (filename, error_message)."""
    if not file_storage or not file_storage.filename:
        return None, None

    original_name = secure_filename(file_storage.filename)
    if not original_name or not _allowed_extension(original_name):
        current_app.logger.warning("Upload rejected: unsupported extension for file '%s'", original_name)
        return None, "Invalid image format. Allowed formats: JPG, JPEG, PNG, WEBP."

    max_size = current_app.config["MAX_CONTENT_LENGTH"]
    # Read at most max_size + 1 bytes so oversized payloads are caught without unbounded memory use
    raw_bytes = file_storage.stream.read(max_size + 1)
    file_size = len(raw_bytes)

    if file_size <= 0:
        current_app.logger.warning("Upload rejected: empty file '%s'", original_name)
        return None, "The uploaded image file is empty."
    if file_size > max_size:
        current_app.logger.warning("Upload rejected: file '%s' exceeds 5 MB limit", original_name)
        return None, "Image file size exceeds the 5 MB limit."

    ext = original_name.rsplit(".", 1)[1].lower()
    stem = original_name.rsplit(".", 1)[0]
    prefix = uuid.uuid4().hex
    # Keep total filename within SQLite String(255) column length
    max_stem_len = 255 - len(prefix) - 1 - 1 - len(ext)
    safe_stem = stem[:max_stem_len] if max_stem_len > 0 else "image"
    unique_name = f"{prefix}_{safe_stem}.{ext}"
    upload_dir = Path(current_app.config["UPLOAD_FOLDER"]).resolve()
    upload_dir.mkdir(parents=True, exist_ok=True)
    target_path = (upload_dir / unique_name).resolve()

    if upload_dir not in target_path.parents:
        current_app.logger.warning("Upload rejected: invalid target path for '%s'", original_name)
        return None, "Invalid upload path."

    # Verify the actual bytes represent a valid supported image
    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            img.verify()
            actual_format = (img.format or "").upper()
        format_map = {
            "JPEG": {"jpg", "jpeg"},
            "PNG": {"png"},
            "WEBP": {"webp"},
        }
        if actual_format not in format_map or ext not in format_map[actual_format]:
            current_app.logger.warning(
                "Upload rejected: format mismatch for '%s' (detected=%s, ext=%s)",
                original_name,
                actual_format,
                ext,
            )
            return None, "Uploaded file content does not match a supported image format."
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        current_app.logger.warning("Upload rejected: unreadable image '%s' (%s)", original_name, exc)
        return None, "Uploaded file is not a valid or readable image."

    # Prefer permanent cloud storage (Cloudinary) when configured on production
    if _cloudinary_is_configured():
        try:
            cloud_url = _upload_to_cloudinary(raw_bytes, prefix)
            current_app.logger.info(
                "Image saved to Cloudinary: bytes=%d",
                file_size,
            )
            return cloud_url, None
        except Exception as exc:
            current_app.logger.error("Cloudinary upload failed: %s", exc)
            return None, "Failed to upload image to cloud storage. Please try again."

    try:
        target_path.write_bytes(raw_bytes)
        current_app.logger.info(
            "Image saved successfully: filename=%s dir=%s bytes=%d",
            unique_name,
            upload_dir,
            file_size,
        )
    except OSError as exc:
        current_app.logger.error("Failed to write image '%s' to '%s': %s", unique_name, upload_dir, exc)
        return None, "Server failed to save the uploaded image."

    return unique_name, None


def _parse_iso_date(value: str) -> date | None:
    if not value:
        return None
    try:
        return datetime.strptime(value.strip(), "%Y-%m-%d").date()
    except ValueError:
        return None


@item_bp.route("/health", methods=["GET"])
def health_check():
    return jsonify({"success": True, "message": "FindBack API is running"})


def _safe_delete_image_if_unreferenced(image_filename: str | None) -> bool:
    """Delete an image file from uploads/ only if no DB record still references it."""
    if not image_filename:
        return False

    # Do not treat remote cloud URLs as local files
    if image_filename.startswith(("http://", "https://")):
        return False

    safe_name = os.path.basename(image_filename)
    if safe_name != image_filename:
        return False

    still_used = Item.query.filter_by(image_filename=safe_name).first()
    if still_used is not None:
        return False

    upload_dir = Path(current_app.config["UPLOAD_FOLDER"]).resolve()
    target_path = (upload_dir / safe_name).resolve()
    if upload_dir not in target_path.parents:
        return False

    try:
        if target_path.exists() and target_path.is_file():
            target_path.unlink(missing_ok=True)
            return True
    except OSError:
        return False
    return False


@item_bp.route("/uploads/<path:filename>", methods=["GET"])
def serve_upload(filename: str):
    safe_name = os.path.basename(filename)
    if not safe_name or safe_name != filename:
        return jsonify({"success": False, "error": "Invalid file path."}), 400

    upload_dir = Path(current_app.config["UPLOAD_FOLDER"]).resolve()
    target = (upload_dir / safe_name).resolve()
    if upload_dir not in target.parents or not target.exists() or not target.is_file():
        return jsonify({"success": False, "error": "Image not found."}), 404

    try:
        return send_from_directory(str(upload_dir), safe_name)
    except FileNotFoundError:
        return jsonify({"success": False, "error": "Image not found."}), 404
    except OSError:
        return jsonify({"success": False, "error": "Unable to read image file."}), 500


@item_bp.route("/items", methods=["GET"])
def list_items():
    search = (request.args.get("search") or "").strip()
    report_type = (request.args.get("type") or "").strip()
    category = normalize_category(request.args.get("category") or "")
    status = (request.args.get("status") or "").strip()
    sort = (request.args.get("sort") or "newest").strip().lower()

    try:
        page = max(int(request.args.get("page", 1)), 1)
    except (ValueError, TypeError):
        page = 1

    try:
        limit = min(max(int(request.args.get("limit", 12)), 1), 100)
    except (ValueError, TypeError):
        limit = 12

    query = Item.query

    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(
                Item.item_name.ilike(pattern),
                Item.description.ilike(pattern),
                Item.location.ilike(pattern),
                Item.category.ilike(pattern),
            )
        )

    if report_type and report_type.lower() not in ("all", "all items"):
        normalized_type = report_type.capitalize()
        if normalized_type in ALLOWED_REPORT_TYPES:
            query = query.filter(Item.report_type == normalized_type)

    if category and category.lower() not in ("all", "all categories"):
        query = query.filter(Item.category.ilike(category))

    if status and status.lower() not in ("all", "all statuses"):
        normalized_status = status.capitalize()
        if normalized_status in ALLOWED_STATUSES:
            query = query.filter(Item.status == normalized_status)

    if sort == "oldest":
        query = query.order_by(Item.created_at.asc(), Item.id.asc())
    else:
        query = query.order_by(Item.created_at.desc(), Item.id.desc())

    total = query.count()
    total_pages = max(math.ceil(total / limit), 1) if total > 0 else 1
    if page > total_pages:
        page = total_pages

    items = query.offset((page - 1) * limit).limit(limit).all()
    base_url = request.host_url.rstrip("/")

    return jsonify(
        {
            "success": True,
            "items": [item.to_dict(base_url) for item in items],
            "total": total,
            "page": page,
            "limit": limit,
            "total_pages": total_pages,
        }
    )


@item_bp.route("/items/<int:item_id>", methods=["GET"])
def get_item(item_id: int):
    item = db.session.get(Item, item_id)
    if not item:
        return jsonify({"success": False, "error": "Item not found."}), 404

    base_url = request.host_url.rstrip("/")
    return jsonify({"success": True, "item": item.to_dict(base_url)})


@item_bp.route("/items/<int:item_id>/related", methods=["GET"])
def get_related_items(item_id: int):
    item = db.session.get(Item, item_id)
    if not item:
        return jsonify({"success": False, "error": "Item not found."}), 404

    try:
        limit = min(max(int(request.args.get("limit", 4)), 1), 12)
    except (ValueError, TypeError):
        limit = 4

    related = (
        Item.query.filter(Item.category == item.category, Item.id != item.id)
        .order_by(Item.created_at.desc(), Item.id.desc())
        .limit(limit)
        .all()
    )
    base_url = request.host_url.rstrip("/")
    return jsonify(
        {
            "success": True,
            "items": [rel.to_dict(base_url) for rel in related],
        }
    )


@item_bp.route("/items", methods=["POST"])
def create_item():
    item_name = (request.form.get("item_name") or "").strip()
    report_type = (request.form.get("report_type") or "").strip().capitalize()
    category = normalize_category(request.form.get("category") or "")
    description = (request.form.get("description") or "").strip()
    location = (request.form.get("location") or "").strip()
    item_date_raw = (request.form.get("item_date") or "").strip()
    contact_name = (request.form.get("contact_name") or "").strip()
    contact_email = (request.form.get("contact_email") or "").strip()
    contact_phone = (request.form.get("contact_phone") or "").strip()

    errors = {}

    if not item_name:
        errors["item_name"] = "Item name is required."
    elif len(item_name) > 150:
        errors["item_name"] = "Item name must be 150 characters or fewer."

    if report_type not in ALLOWED_REPORT_TYPES:
        errors["report_type"] = "Report type must be 'Lost' or 'Found'."

    if not category:
        errors["category"] = "Category is required."
    elif category not in ALLOWED_CATEGORIES:
        errors["category"] = "Please select a valid category."

    if not description:
        errors["description"] = "Description is required."
    elif len(description) < 5:
        errors["description"] = "Please provide a slightly more detailed description."

    if not location:
        errors["location"] = "Location is required."
    elif len(location) > 200:
        errors["location"] = "Location must be 200 characters or fewer."

    parsed_date = _parse_iso_date(item_date_raw)
    if not parsed_date:
        errors["item_date"] = "Please provide a valid date (YYYY-MM-DD)."
    elif parsed_date > date.today():
        errors["item_date"] = "Date cannot be in the future."

    if not contact_name:
        errors["contact_name"] = "Contact name is required."
    elif len(contact_name) > 120:
        errors["contact_name"] = "Contact name must be 120 characters or fewer."

    if not contact_email or not EMAIL_REGEX.match(contact_email):
        errors["contact_email"] = "Please provide a valid email address."

    if contact_phone and not PHONE_REGEX.match(contact_phone):
        errors["contact_phone"] = "Please provide a valid phone number."

    if errors:
        first_message = next(iter(errors.values()))
        return jsonify({"success": False, "error": first_message, "errors": errors}), 400

    image_file = request.files.get("image")
    current_app.logger.info(
        "POST /api/items received: content_type=%s files_count=%d image_filename=%s upload_dir=%s",
        request.content_type,
        len(request.files),
        secure_filename(image_file.filename) if (image_file and image_file.filename) else None,
        Path(current_app.config["UPLOAD_FOLDER"]).resolve(),
    )
    image_filename = None
    if image_file and image_file.filename:
        image_filename, img_error = _save_validated_image(image_file)
        if img_error:
            return jsonify({"success": False, "error": img_error, "errors": {"image": img_error}}), 400

    new_item = Item(
        item_name=item_name,
        report_type=report_type,
        category=category,
        description=description,
        location=location,
        item_date=parsed_date,
        contact_name=contact_name,
        contact_email=contact_email,
        contact_phone=contact_phone or None,
        image_filename=image_filename,
        status="Open",
    )

    try:
        db.session.add(new_item)
        db.session.commit()
    except Exception as exc:
        db.session.rollback()
        current_app.logger.error("Database error creating item report: %s", exc)
        if image_filename and not image_filename.startswith(("http://", "https://")):
            upload_path = Path(current_app.config["UPLOAD_FOLDER"]).resolve() / image_filename
            if upload_path.exists():
                upload_path.unlink(missing_ok=True)
        return jsonify({"success": False, "error": "Failed to save item report."}), 500

    base_url = request.host_url.rstrip("/")
    return (
        jsonify(
            {
                "success": True,
                "message": "Item report created successfully.",
                "id": new_item.id,
                "item": new_item.to_dict(base_url),
            }
        ),
        201,
    )


@item_bp.route("/items/<int:item_id>/status", methods=["PATCH"])
def update_item_status(item_id: int):
    item = db.session.get(Item, item_id)
    if not item:
        return jsonify({"success": False, "error": "Item not found."}), 404

    payload = request.get_json(silent=True) or {}
    new_status = (payload.get("status") or "").strip().capitalize()

    if new_status not in ALLOWED_STATUSES:
        return (
            jsonify(
                {
                    "success": False,
                    "error": f"Invalid status. Allowed values: {', '.join(ALLOWED_STATUSES)}.",
                }
            ),
            400,
        )

    item.status = new_status
    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"success": False, "error": "Failed to update item status."}), 500

    base_url = request.host_url.rstrip("/")
    return jsonify(
        {
            "success": True,
            "message": f"Item status updated to {new_status}.",
            "item": item.to_dict(base_url),
        }
    )


@item_bp.route("/items/<int:item_id>", methods=["DELETE"])
def delete_item(item_id: int):
    item = db.session.get(Item, item_id)
    if not item:
        return jsonify({"success": False, "error": "Item not found."}), 404

    image_filename = item.image_filename
    try:
        db.session.delete(item)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"success": False, "error": "Failed to delete item."}), 500

    if image_filename:
        _safe_delete_image_if_unreferenced(image_filename)

    return jsonify({"success": True, "message": "Item deleted successfully."})
