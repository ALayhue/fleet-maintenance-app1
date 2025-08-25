# Fleet Maintenance App (Ready-to-Deploy)

Full-stack web app to track trucks & trailers, repairs, and maintenance.

**Stack**
- Node.js + Express (serves API + static frontend)
- SQLite (file-based DB using `better-sqlite3`)
- React + Vite + Tailwind (built into `backend/public`)

## Local Run (one command)
```bash
# Requires Node 18+
npm ci
npm start
# App runs on http://localhost:8080
```

## Deploy to Render (recommended)
1. Create a new **Web Service** on Render.
2. **Root directory**: repository root.
3. **Build command**: `npm ci`
4. **Start command**: `npm start`
5. Add (optional) env var `NODE_ENV=production`.
6. Render will run `postinstall` which builds the frontend into `backend/public`.

> SQLite file will be created at `backend/db.sqlite3`. For persistent storage, enable a Render Disk and set `SQLITE_PATH=/opt/render/project/src/backend/db.sqlite3` or a mounted path.

## Deploy to Docker (self-host)
```bash
docker build -t fleet-maint .
docker run -p 8080:8080 -v $(pwd)/data:/app/backend -e SQLITE_PATH=/app/backend/data.sqlite3 fleet-maint
```

## API Quick Reference
- `GET /api/health`
- `GET /api/equipment`
- `POST /api/equipment`
- `PUT /api/equipment/:id`
- `DELETE /api/equipment/:id`
- `GET /api/repairs`
- `POST /api/repairs`
- `PUT /api/repairs/:id`
- `DELETE /api/repairs/:id`
- `GET /api/equipment/:id/repairs`
- `GET /api/stats/summary`

## Notes
- Driver signature stored as typed string (can be upgraded to a signature pad later).
- Tire fields include **location** and **amount** per your earlier preference.
- You can export data by querying the API and saving as CSV in a future update.
