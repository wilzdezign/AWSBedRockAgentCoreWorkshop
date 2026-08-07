# Issue Tracker Backend

A Node.js/Express backend service for a team issue tracker with SQLite persistence.

## Prerequisites

- Node.js 22+

## Install

```bash
cd backend
npm install
```

## Configuration (Environment Variables)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Port the server listens on | `3000` |
| `STATIC_DIR` | Directory to serve static frontend assets from | `./public` |
| `ALLOWED_ORIGIN` | CORS allowed origin (for frontend dev servers on a different port) | all origins |
| `DB_PATH` | Path to the SQLite database file | `./data/issues.db` |

## Start

```bash
cd backend
npm start
```

The server starts in the foreground and listens on `http://127.0.0.1:3000` (or the configured PORT).

## API

All endpoints are prefixed with `/api/v1`. See the integration brief for the full contract.

### Endpoints

- `POST /api/v1/issues` — Create an issue
- `GET /api/v1/issues` — List issues (optional `?status=open|in_progress|done`)
- `GET /api/v1/issues/:id` — Get a single issue
- `PATCH /api/v1/issues/:id/status` — Advance issue status
- `POST /api/v1/issues/:id/comments` — Add a comment to an issue
- `GET /api/v1/issues/:id/comments` — List comments for an issue
- `GET /api/v1/summary` — Per-status issue counts

### Error Responses

All errors return:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Human-readable description" } }
```

### Status Lifecycle

`open` → `in_progress` → `done`

Only forward transitions along this path are allowed. Any other transition returns 409.
