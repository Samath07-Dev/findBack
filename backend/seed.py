"""Optional seed script for FindBack demonstration data.

Run manually from the backend directory:
    python seed.py

It is idempotent: if items already exist with the same sample names/emails,
it skips inserting duplicates.
"""

from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from app import create_app
from extensions import db
from models import Item

SAMPLE_ITEMS = [
    {
        "item_name": "Black Leather Wallet",
        "report_type": "Lost",
        "category": "Wallets",
        "description": "Slim bifold black leather wallet containing a few store cards and a small metro pass. Slightly worn along the fold. [Sample demo report]",
        "location": "Electronics Street, Central Shopping Area",
        "days_ago": 1,
        "contact_name": "Demo Reporter 1",
        "contact_email": "demo.wallet@example.com",
        "contact_phone": "+1 555 010 1001",
        "status": "Open",
        "image_theme": ("#18181B", "#7C3AED", "WALLET"),
    },
    {
        "item_name": "Blue Canvas Backpack",
        "report_type": "Found",
        "category": "Bags",
        "description": "Navy blue canvas backpack found on a wooden bench near the north fountain. Has two front zippered pockets and a silver keychain tag. [Sample demo report]",
        "location": "Greenview Public Park, North Gate",
        "days_ago": 2,
        "contact_name": "Demo Finder 2",
        "contact_email": "demo.backpack@example.com",
        "contact_phone": "+1 555 010 1002",
        "status": "Open",
        "image_theme": ("#1E3A8A", "#60A5FA", "BACKPACK"),
    },
    {
        "item_name": "Wireless Over-Ear Headphones",
        "report_type": "Lost",
        "category": "Electronics",
        "description": "Matte black noise-cancelling headphones left in a soft grey zip pouch near the window booth. [Sample demo report]",
        "location": "Corner Bistro Restaurant, Downtown",
        "days_ago": 3,
        "contact_name": "Demo Reporter 3",
        "contact_email": "demo.headphones@example.com",
        "contact_phone": "+1 555 010 1003",
        "status": "Claimed",
        "image_theme": ("#312E81", "#A78BFA", "HEADPHONES"),
    },
    {
        "item_name": "Set of Brass & Silver Keys",
        "report_type": "Found",
        "category": "Keys",
        "description": "Three house keys and one small locker key on a purple braided lanyard. Found near the ground-floor elevator lobby. [Sample demo report]",
        "location": "Horizon Office Building, Lobby",
        "days_ago": 4,
        "contact_name": "Demo Finder 4",
        "contact_email": "demo.keys@example.com",
        "contact_phone": None,
        "status": "Open",
        "image_theme": ("#78350F", "#FBBF24", "KEYS"),
    },
    {
        "item_name": "University Student ID Card",
        "report_type": "Lost",
        "category": "Documents & ID Cards",
        "description": "Laminated student identification card in a clear sleeve. Lost while boarding the evening express bus. [Sample demo report]",
        "location": "Central Bus Station, Platform 4",
        "days_ago": 5,
        "contact_name": "Demo Reporter 5",
        "contact_email": "demo.idcard@example.com",
        "contact_phone": "+1 555 010 1005",
        "status": "Open",
        "image_theme": ("#4C1D95", "#C4B5FD", "ID CARD"),
    },
    {
        "item_name": "Silver Smartwatch",
        "report_type": "Found",
        "category": "Accessories",
        "description": "Round-face silver smartwatch with a dark grey silicone strap. Found at the seating area outside the food court. [Sample demo report]",
        "location": "Metro Shopping Mall, Food Court Level 2",
        "days_ago": 6,
        "contact_name": "Demo Finder 6",
        "contact_email": "demo.watch@example.com",
        "contact_phone": "+1 555 010 1006",
        "status": "Returned",
        "image_theme": ("#334155", "#94A3B8", "WATCH"),
    },
    {
        "item_name": "Spiral-Bound Engineering Notebook",
        "report_type": "Lost",
        "category": "Books",
        "description": "Hardcover violet spiral notebook filled with handwritten study notes and diagrams. [Sample demo report]",
        "location": "City Public Library, 2nd Floor Reading Room",
        "days_ago": 7,
        "contact_name": "Demo Reporter 7",
        "contact_email": "demo.notebook@example.com",
        "contact_phone": None,
        "status": "Open",
        "image_theme": ("#5B21B6", "#DDD6FE", "NOTEBOOK"),
    },
    {
        "item_name": "Insulated Stainless Water Bottle",
        "report_type": "Found",
        "category": "Personal Items",
        "description": "750ml matte teal insulated bottle with a black flip-top lid. Left beside the spectator stands. [Sample demo report]",
        "location": "Westside Sports Ground",
        "days_ago": 8,
        "contact_name": "Demo Finder 8",
        "contact_email": "demo.bottle@example.com",
        "contact_phone": "+1 555 010 1008",
        "status": "Returned",
        "image_theme": ("#115E59", "#5EEAD4", "BOTTLE"),
    },
    {
        "item_name": "Smartphone in Clear Case",
        "report_type": "Lost",
        "category": "Electronics",
        "description": "Modern smartphone with a transparent protective bumper case and purple wallpaper on the lock screen. [Sample demo report]",
        "location": "Central Railway Station, Ticket Hall",
        "days_ago": 9,
        "contact_name": "Demo Reporter 9",
        "contact_email": "demo.phone@example.com",
        "contact_phone": "+1 555 010 1009",
        "status": "Open",
        "image_theme": ("#1E1B4B", "#8B5CF6", "PHONE"),
    },
    {
        "item_name": "Tortoiseshell Sunglasses",
        "report_type": "Found",
        "category": "Accessories",
        "description": "Classic brown tortoiseshell sunglasses inside a soft beige cloth pouch. Found on the garden pavilion bench. [Sample demo report]",
        "location": "Botanical Public Garden, East Pavilion",
        "days_ago": 10,
        "contact_name": "Demo Finder 10",
        "contact_email": "demo.glasses@example.com",
        "contact_phone": "+1 555 010 1010",
        "status": "Open",
        "image_theme": ("#451A03", "#D97706", "SUNGLASSES"),
    },
]


def _create_sample_image(upload_dir: Path, filename: str, bg: str, accent: str, label: str, report_type: str):
    """Create a clean, minimal placeholder card image for sample seed records."""
    path = upload_dir / filename
    if path.exists():
        return

    w, h = 800, 600
    img = Image.new("RGB", (w, h), bg)
    draw = ImageDraw.Draw(img)

    # Subtle geometric decoration
    draw.ellipse((540, -100, 960, 320), fill=accent)
    draw.ellipse((-120, 380, 260, 760), outline=accent, width=6)

    # Center card frame
    draw.rounded_rectangle((70, 120, 730, 480), radius=28, fill="#FFFFFF", outline="#E4E4E7", width=2)
    draw.rounded_rectangle((110, 165, 250, 210), radius=12, fill="#F5F3FF")

    try:
        title_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 48)
        small_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
    except OSError:
        title_font = ImageFont.load_default()
        small_font = ImageFont.load_default()

    draw.text((132, 176), f"{report_type.upper()}", fill="#5B21B6", font=small_font)
    draw.text((110, 260), label, fill="#18181B", font=title_font)
    draw.text((110, 345), "FindBack Sample Demonstration Image", fill="#71717A", font=small_font)
    draw.rectangle((110, 415, 290, 422), fill=accent)

    img.save(path, format="PNG")


def seed_database():
    app = create_app()
    with app.app_context():
        upload_dir = Path(app.config["UPLOAD_FOLDER"])
        upload_dir.mkdir(parents=True, exist_ok=True)

        inserted = 0
        now = datetime.now(timezone.utc)

        for idx, data in enumerate(SAMPLE_ITEMS, start=1):
            exists = Item.query.filter_by(
                item_name=data["item_name"],
                contact_email=data["contact_email"],
            ).first()
            if exists:
                continue

            filename = f"seed_{idx:02d}_{data['image_theme'][2].lower().replace(' ', '_')}.png"
            bg, accent, label = data["image_theme"]
            _create_sample_image(upload_dir, filename, bg, accent, label, data["report_type"])

            item = Item(
                item_name=data["item_name"],
                report_type=data["report_type"],
                category=data["category"],
                description=data["description"],
                location=data["location"],
                item_date=date.today() - timedelta(days=data["days_ago"]),
                contact_name=data["contact_name"],
                contact_email=data["contact_email"],
                contact_phone=data["contact_phone"],
                image_filename=filename,
                status=data["status"],
                created_at=now - timedelta(days=data["days_ago"], hours=idx),
            )
            db.session.add(item)
            inserted += 1

        db.session.commit()
        print(f"Seed complete: {inserted} new sample item(s) added.")


if __name__ == "__main__":
    seed_database()
