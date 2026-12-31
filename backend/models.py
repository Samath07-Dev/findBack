from datetime import datetime, timezone

from sqlalchemy import CheckConstraint

from extensions import db

ALLOWED_REPORT_TYPES = ("Lost", "Found")
ALLOWED_STATUSES = ("Open", "Claimed", "Returned")
ALLOWED_CATEGORIES = (
    "Electronics",
    "Wallets",
    "Documents & ID Cards",
    "Bags",
    "Keys",
    "Accessories",
    "Clothing",
    "Books",
    "Personal Items",
    "Other",
)

CATEGORY_ALIASES = {
    "wallets / money": "Wallets",
    "wallets": "Wallets",
    "documents / id cards": "Documents & ID Cards",
    "documents & id cards": "Documents & ID Cards",
    "electronics": "Electronics",
    "bags": "Bags",
    "keys": "Keys",
    "accessories": "Accessories",
    "clothing": "Clothing",
    "books": "Books",
    "personal items": "Personal Items",
    "other": "Other",
}


def normalize_category(value: str) -> str:
    if not value:
        return ""
    return CATEGORY_ALIASES.get(value.strip().lower(), value.strip())


class Item(db.Model):
    __tablename__ = "items"
    __table_args__ = (
        CheckConstraint(
            "report_type IN ('Lost', 'Found')",
            name="ck_items_report_type",
        ),
        CheckConstraint(
            "status IN ('Open', 'Claimed', 'Returned')",
            name="ck_items_status",
        ),
    )

    id = db.Column(db.Integer, primary_key=True)
    item_name = db.Column(db.String(150), nullable=False)
    report_type = db.Column(db.String(10), nullable=False, index=True)
    category = db.Column(db.String(60), nullable=False, index=True)
    description = db.Column(db.Text, nullable=False)
    location = db.Column(db.String(200), nullable=False)
    item_date = db.Column(db.Date, nullable=False)
    contact_name = db.Column(db.String(120), nullable=False)
    contact_email = db.Column(db.String(180), nullable=False)
    contact_phone = db.Column(db.String(30), nullable=True)
    image_filename = db.Column(db.String(255), nullable=True)
    status = db.Column(db.String(20), nullable=False, default="Open", index=True)
    created_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    def to_dict(self, base_url: str = "") -> dict:
        image_url = None
        if self.image_filename:
            if self.image_filename.startswith(("http://", "https://")):
                # Permanent cloud URL (e.g., Cloudinary)
                image_url = self.image_filename
            else:
                prefix = base_url.rstrip("/")
                image_url = (
                    f"{prefix}/api/uploads/{self.image_filename}"
                    if prefix
                    else f"/api/uploads/{self.image_filename}"
                )

        return {
            "id": self.id,
            "item_name": self.item_name,
            "report_type": self.report_type,
            "category": self.category,
            "description": self.description,
            "location": self.location,
            "item_date": self.item_date.isoformat() if self.item_date else None,
            "contact_name": self.contact_name,
            "contact_email": self.contact_email,
            "contact_phone": self.contact_phone,
            "image_filename": self.image_filename,
            "image_url": image_url,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
