# OfferEdge — full stack

Interview and resume readiness app: **React + Vite** UI and **FastAPI** API.

| Folder | What it is |
|--------|------------|
| `offeredge/` | Frontend (run `npm install` here or use root scripts) |
| `offeredge-backend/` | Backend API (Python, FastAPI) |

## Quick start (local)

**1. Frontend**

```bash
npm run install:web
npm run dev
```

Opens the dev server (usually http://localhost:5173).

**2. API (optional — for real login, saved prep runs, dashboard)**

```bash
cd offeredge-backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
# copy and edit .env — see offeredge-backend/README.md
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

From the **repo root** you can also run: `npm run start:api` (after `npm install --prefix offeredge-backend` once so npm sees that folder).

**3. Point the UI at the API**

In `offeredge/`, copy `.env.example` to `.env` and set:

`VITE_API_URL=http://127.0.0.1:8000`

Then restart `npm run dev` (or rebuild for production).

## Root npm scripts

| Command | What it does |
|---------|----------------|
| `npm run install:web` | Install frontend dependencies |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build → `offeredge/dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run start:api` | Start FastAPI (see backend README) |

## Deploy (short)

- **Demo only:** deploy `offeredge` — build outputs `dist/` and host those static files. No API needed for in-browser prep.
- **Full app:** host `dist/` **and** deploy `offeredge-backend` with Postgres + env vars; set `VITE_API_URL` at **build** time and `FRONTEND_ORIGIN` on the API to your live site URL.

More detail: `offeredge/README.md` and `offeredge-backend/README.md`.
