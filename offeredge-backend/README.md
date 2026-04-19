# OfferEdge API (FastAPI)

Backend for **OfferEdge**: JD-based prep (`POST /prep`), sessions, dashboard stats, and auth.

## Stack

FastAPI, SQLAlchemy, PostgreSQL (or SQLite via `DATABASE_URL`), JWT auth, slowapi rate limiting.

## Layout

```
offeredge-backend/
├── main.py
├── config.py
├── database.py
├── models.py
├── schemas.py
├── auth.py
├── prep_engine.py
├── seed_library.py
├── requirements.txt
├── .env.example
└── routers/
    ├── auth.py
    ├── prep.py          # POST /prep
    ├── sessions.py
    └── dashboard.py
```

## Local setup

```bash
cd offeredge-backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
cp .env.example .env         # create and fill secrets
```

Set at least:

- `DATABASE_URL` — e.g. `postgresql://user:pass@localhost:5432/offeredge` or SQLite URL if you use one
- `JWT_SECRET`
- `GEMINI_API_KEY` — still required by `config.py` settings (even if prep uses heuristics only); use a placeholder if you only run prep offline

Set `FRONTEND_ORIGIN` to match the Vite dev server (default `http://localhost:5173`).

## Run

From this folder:

```bash
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

From **monorepo root** (after `npm install --prefix offeredge-backend` once so npm sees the folder):

```bash
npm run start:api
```

Docs: `http://127.0.0.1:8000/docs`

## Frontend

Point the UI at this API with `VITE_API_URL=http://127.0.0.1:8000` in `offeredge/.env`, then `npm run build` in `offeredge/`.
