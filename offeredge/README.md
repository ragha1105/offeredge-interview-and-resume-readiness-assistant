# OfferEdge (frontend)

Interview and resume readiness UI (Vite + React).

## Setup

```bash
# from repo root
npm run install:web

# or from this folder
npm install
```

Copy `.env.example` to `.env` and set `VITE_API_URL` to your FastAPI base (e.g. `http://127.0.0.1:8000`). Rebuild after changing env vars.

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Local dev server (default port 5173) |
| `npm run build` | Production bundle → `dist/` |
| `npm run preview` | Serve `dist/` locally |

From monorepo root, use `npm run dev`, `npm run build`, and `npm run preview` (they forward to this package).

## API

The signed-in flows call `offeredge-backend` (`POST /prep`, `/sessions`, `/dashboard/stats`, etc.). CORS on the API must allow your Vite origin.
