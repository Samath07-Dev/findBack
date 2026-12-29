# FindBack – Lost & Found Platform

> **"Lost Something? Let's Find It Back."**

FindBack is a full-stack public Lost & Found web application built with **React**, **Vite**, **Tailwind CSS**, **Flask**, and **SQLite**. It allows anyone to report lost belongings, list found items, search and filter reports, upload photographs, and connect directly with reporters — without requiring registration or login.

---

## 1. Project Overview

People frequently lose personal belongings in public places such as shopping malls, restaurants, offices, educational institutions, parks, and public transport. FindBack provides one clean, centralized platform where owners and finders can publish reports, discover potential matches, and track whether an item is **Open**, **Claimed**, or **Returned**.

## 2. Problem Statement

Without a single convenient digital platform, people who lose items and people who find them rarely have an easy way to connect. FindBack solves this by offering a simple, accessible, and responsive web application backed by a persistent database and REST API.

## 3. Objectives

- Provide a simple, no-login flow for reporting lost and found belongings.
- Allow uploading, validating, and previewing item photographs.
- Enable fast, case-insensitive search combined with type, category, status, and sort filters.
- Connect item owners with finders via Email, Phone, and WhatsApp links.
- Track item lifecycle status (`Open`, `Claimed`, `Returned`).
- Deliver a polished, mobile-friendly user interface.

## 4. Features

- **Home Page**: Hero with search bar, Lost/Found quick-action buttons, dynamic platform statistics from SQLite, latest 6 reports, category browsing grid, and How It Works section.
- **Browse Items Page**: Combined search and multi-filter controls (Report Type, Category, Status, Sort Order), skeleton loading states, pagination, and empty state with Clear Filters.
- **Report Item Page**: Selectable Lost/Found cards, client- and server-side validation, image upload with live preview/replace/remove (JPG, JPEG, PNG, WEBP up to 5 MB), and redirect to the newly created item page.
- **Item Details Page**: Full item details, click-to-enlarge image lightbox, Mail/Call/WhatsApp contact actions, confirmation-gated status updates persisted to SQLite, and related items from the same category.
- **About Page**: Mission, problem statement, key benefits, and common public use cases.
- **Optional Seed Script**: Idempotent `seed.py` script that adds 10 sample demonstration reports with generated preview images.

## 5. Technology Stack

### Frontend
- React 19 + Vite
- JavaScript (ES Modules)
- Tailwind CSS v4
- React Router DOM
- Axios
- Lucide React Icons

### Backend
- Python 3
- Flask
- Flask-CORS
- Flask-SQLAlchemy
- Pillow (image content verification)
- Werkzeug (`secure_filename`)

### Database
- SQLite (`backend/instance/findback.db`)

## 6. System Architecture

The frontend and backend are cleanly decoupled:

- The **React frontend** (`http://localhost:5173`) communicates with the **Flask REST API** (`http://localhost:5000/api`) using a centralized Axios client configured via `VITE_API_URL`.
- **Flask** validates all requests, persists records in **SQLite** via SQLAlchemy, verifies and stores uploaded images in `backend/uploads/`, and serves them through `/api/uploads/<filename>`.

## 7. Project Folder Structure

```text
findback/
├── backend/
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── item_routes.py
│   │   └── stats_routes.py
│   ├── instance/          # Auto-created; contains findback.db
│   ├── uploads/           # Auto-created; stores uploaded images
│   ├── app.py
│   ├── config.py
│   ├── extensions.py
│   ├── models.py
│   ├── requirements.txt
│   ├── seed.py
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CategoryCard.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ItemCard.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── SkeletonCard.jsx
│   │   │   ├── StatsCard.jsx
│   │   │   └── Toast.jsx
│   │   ├── pages/
│   │   │   ├── About.jsx
│   │   │   ├── BrowseItems.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── ItemDetails.jsx
│   │   │   ├── NotFound.jsx
│   │   │   └── ReportItem.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## 8. Database Schema (`items` table)

| Column | Type | Constraints |
|---|---|---|
| `id` | Integer | Primary Key |
| `item_name` | String(150) | Not Null |
| `report_type` | String(10) | Not Null, CHECK `IN ('Lost', 'Found')` |
| `category` | String(60) | Not Null, Indexed |
| `description` | Text | Not Null |
| `location` | String(200) | Not Null |
| `item_date` | Date | Not Null |
| `contact_name` | String(120) | Not Null |
| `contact_email` | String(180) | Not Null |
| `contact_phone` | String(30) | Nullable |
| `image_filename` | String(255) | Nullable |
| `status` | String(20) | Not Null, Default `'Open'`, CHECK `IN ('Open', 'Claimed', 'Returned')` |
| `created_at` | DateTime | Not Null (UTC) |

## 9. REST API Documentation

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check returning `{ "success": true, "message": "FindBack API is running" }` |
| `GET` | `/api/items` | List items with `search`, `type`, `category`, `status`, `sort` (`newest`/`oldest`), `page`, `limit` |
| `GET` | `/api/items/<id>` | Fetch full details for a single item (`404` if missing) |
| `GET` | `/api/items/<id>/related` | Fetch related items from the same category |
| `POST` | `/api/items` | Create a new report (`multipart/form-data`, optional `image` file) |
| `PATCH` | `/api/items/<id>/status` | Update status (`{ "status": "Open" | "Claimed" | "Returned" }`) |
| `DELETE` | `/api/items/<id>` | Delete an item report and its uploaded image (not exposed in public UI) |
| `GET` | `/api/stats` | Dynamic counts: `total_items`, `lost_items`, `found_items`, `open_items`, `claimed_items`, `returned_items` |
| `GET` | `/api/uploads/<filename>` | Safely serve uploaded item images |

## 10. Installation & Local Execution (macOS)

### Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

*(Optional)* Load 10 sample demonstration reports into SQLite (safe to re-run; skips duplicates):

```bash
python seed.py
```

Start the Flask server:

```bash
python app.py
```

- Backend API: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

### Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

- Frontend App: `http://localhost:5173`

## 11. Environment Configuration

Frontend (`frontend/.env`):

```env
VITE_API_URL=http://localhost:5000/api
```

Optional Backend environment variables:

- `PORT` (default `5000`)
- `FLASK_DEBUG` (default `true`)
- `DATABASE_URL` (default `sqlite:///.../backend/instance/findback.db`)
- `CORS_ORIGINS` (default `http://localhost:5173,http://127.0.0.1:5173`)
- `SECRET_KEY`

## 12. Image Upload Security

- Only `JPG`, `JPEG`, `PNG`, and `WEBP` extensions are accepted.
- Maximum file size is **5 MB** (`MAX_CONTENT_LENGTH`).
- Filenames are sanitized with `secure_filename` and prefixed with a unique UUID.
- Actual file content is verified with Pillow (`Image.open(...).verify()`) and matched against the extension.
- Images are stored exclusively inside `backend/uploads/` and served via a basename-checked route.

## 13. Demo Workflow

1. Open `http://localhost:5173` to view live statistics, recently reported items, and categories.
2. Use the hero search bar or click a category card to jump into **Browse Items** with filters pre-applied.
3. Combine keyword search, Lost/Found filter, category filter, status filter, and sorting.
4. Click **Report Item**, select **I Lost Something** or **I Found Something**, fill out the form, attach a photo, and submit.
5. On the new item detail page, test the image lightbox, contact links, and **Update Item Status** confirmation dialog.
6. Refresh the browser and return to the Home page to confirm status updates and statistics persist in SQLite.

## 14. Known Limitations

- **No authentication**: As designed for this public demonstration, anyone can view contact details and update an item's status. Status updates are not verified ownership actions.
- **No moderation or spam protection**: Public submissions appear immediately without review or rate limiting.
- **Local storage**: SQLite and local disk uploads are ideal for local demos and small deployments; a production rollout would use a managed database and object storage (e.g., PostgreSQL + S3).
