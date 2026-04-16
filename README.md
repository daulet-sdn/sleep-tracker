# Sleep Tracker

A full-stack web application for tracking sleep built with **Angular 17** (frontend) and **Django + DRF** (backend).

---

## Features

- User registration & JWT login
- Add, view, edit, and delete sleep records
- Sleep quality rating (Poor / Fair / Good / Excellent)
- Duration auto-calculation
- Stats dashboard (total records, average duration, quality breakdown)
- Paginated record list
- Token auto-refresh

---

## Project Structure

```
sleep-tracker/
├── backend/        Django + DRF API
└── frontend/       Angular 17 standalone app
```

---

## Backend Setup

```bash
cd backend

# 1. Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Run migrations
python manage.py makemigrations accounts sleep
python manage.py migrate

# 4. Create superuser (optional, for /admin)
python manage.py createsuperuser

# 5. Start server
python manage.py runserver
```

Backend runs at: http://localhost:8000

---

## Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start dev server (proxies /api to localhost:8000)
npm start
```

Frontend runs at: http://localhost:4200

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register/ | Register new user |
| POST | /api/auth/login/ | Login, get JWT tokens |
| POST | /api/auth/refresh/ | Refresh access token |
| GET | /api/auth/profile/ | Get current user profile |
| GET | /api/sleep-records/ | List sleep records (paginated) |
| POST | /api/sleep-records/ | Create sleep record |
| GET | /api/sleep-records/{id}/ | Get single record |
| PATCH | /api/sleep-records/{id}/ | Update record |
| DELETE | /api/sleep-records/{id}/ | Delete record |
| GET | /api/sleep-records/stats/ | Get stats summary |

Query params for listing: `?start=YYYY-MM-DD&end=YYYY-MM-DD&page=1`

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 17, standalone components, reactive forms |
| Backend | Django 4.2, Django REST Framework 3.14 |
| Auth | JWT via djangorestframework-simplejwt |
| Database | SQLite (dev) — swap to PostgreSQL for production |
| CORS | django-cors-headers |
