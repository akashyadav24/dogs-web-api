# 🐕 Dogs Web API

A small full-stack web application to **create, read, update and delete** dog breeds
and their sub-breeds. Changes are stored in a database, so they **persist** across
browser sessions, restarts and redeploys.

Built for the Hutchison "Dogs Web API" code test.

- **Live app:** _<add your deployed URL here after deploying>_
- **Stack:** React + Vite + Tailwind (frontend) · Node.js + Express (REST API) · MongoDB (persistence)
- **Bonus:** the identical REST API is also implemented in **Go** (`net/http` + MongoDB driver) under [`server-go/`](./server-go) — see its [README](./server-go/README.md).

---

## Table of contents
- [What it does](#what-it-does)
- [Architecture](#architecture)
- [Data model](#data-model)
- [Running locally](#running-locally)
- [API reference](#api-reference)
- [How persistence works](#how-persistence-works)
- [Tests](#tests)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Design notes & trade-offs](#design-notes--trade-offs)

---

## What it does

The supplied `dogs.json` is a map of breeds to sub-breeds, e.g.
`"bulldog": ["boston", "french"]`. The app lets you, through a browser GUI:

- **View** all breeds, with a live **search** across breed and sub-breed names.
- **Add** a new breed (optionally with sub-breeds).
- **Rename** or **delete** a breed.
- **Add, rename and delete sub-breeds** within a breed.

Every action calls a REST API which writes to MongoDB, so the list is the same for
everyone and survives closing the browser.

## Architecture

```
Browser ──HTTP──▶  Express server  ──▶  MongoDB
  React SPA          /api/*  REST         breeds collection
  (served by Express in production)
```

In production the Express server serves **both** the built React app and the `/api`
routes from a **single origin / single URL** — so there is one link to open and no
CORS to configure. In local development the React dev server (Vite, port 5173) proxies
`/api` calls to the Express server (port 4000).

## Data model

A single `Breed` collection. Each document mirrors one entry from `dogs.json`:

```json
{ "name": "bulldog", "subBreeds": ["boston", "french"] }
```

- `name` is unique, lowercased and trimmed, so "Pug" and "pug" are the same breed.
- `subBreeds` is a de-duplicated list of lowercased names.

## Running locally

### Prerequisites
- **Node.js 18+**
- A **MongoDB** connection string — either a local MongoDB, or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) M0 cluster.

### 1. Clone & configure
```bash
git clone <your-repo-url>
cd dogs-web-api
cp .env.example .env      # then edit .env and set MONGODB_URI
```

### 2. Install dependencies
```bash
npm run install:all       # installs both server/ and client/
```

### 3. Run in development (two live-reloading servers)
```bash
npm run dev               # API on :4000, React app on :5173
```
Open **http://localhost:5173**. On first run the database is seeded from `dogs.json`.

### Run as production build locally
```bash
npm run build             # builds the React app into client/dist
npm start                 # Express serves the app + API on :4000
```
Open **http://localhost:4000**.

## API reference

Base path: `/api`. All bodies and responses are JSON. Names are case-insensitive.

| Method   | Endpoint                              | Description                         | Success |
|----------|---------------------------------------|-------------------------------------|---------|
| `GET`    | `/api/health`                         | Health check                        | 200     |
| `GET`    | `/api/breeds`                         | List all breeds (`?search=` filter) | 200     |
| `GET`    | `/api/breeds/:name`                   | Get one breed                       | 200     |
| `POST`   | `/api/breeds`                         | Create breed `{ name, subBreeds? }` | 201     |
| `PUT`    | `/api/breeds/:name`                   | Rename / replace sub-breeds         | 200     |
| `DELETE` | `/api/breeds/:name`                   | Delete a breed                      | 204     |
| `POST`   | `/api/breeds/:name/sub-breeds`        | Add sub-breed `{ subBreed }`        | 201     |
| `PUT`    | `/api/breeds/:name/sub-breeds/:sub`   | Rename a sub-breed `{ subBreed }`   | 200     |
| `DELETE` | `/api/breeds/:name/sub-breeds/:sub`   | Delete a sub-breed                  | 200     |

**Errors** return a consistent envelope: `{ "error": { "message": "..." } }`, with
`400` (invalid input), `404` (not found) and `409` (duplicate) as appropriate.

### Examples
```bash
# List breeds matching "terrier"
curl "http://localhost:4000/api/breeds?search=terrier"

# Create a breed
curl -X POST http://localhost:4000/api/breeds \
  -H "Content-Type: application/json" \
  -d '{ "name": "shepherd", "subBreeds": ["german", "australian"] }'

# Delete a breed
curl -X DELETE http://localhost:4000/api/breeds/pug
```

## How persistence works

Data lives in MongoDB, **not** in a file or in memory. On startup the server seeds the
database from `dogs.json` **only if the collection is empty** (`seedIfEmpty`). Once data
exists — including after you edit it — seeding is skipped, so your changes are never
overwritten by a restart or redeploy. This satisfies the brief's requirement: delete the
Pug, close the browser, reopen it, and the Pug is still gone.

## Tests

The API has automated tests (Jest + Supertest) that run against an **in-memory MongoDB**
(`mongodb-memory-server`), so no external database is needed:

```bash
npm test        # from the repo root (runs the server test suite)
```

Coverage includes seeding, every CRUD path, search, validation (`400`), duplicates
(`409`), not-found (`404`) and all sub-breed operations.

## Deployment (split: frontend + backend deployed separately)

The **backend (Go API)** deploys to [Render](https://render.com) as a Docker service, and the
**frontend (React static build)** deploys to [Vercel](https://vercel.com). Both have free tiers
with no payment details required. The frontend calls the backend via `VITE_API_BASE_URL`; the Go
server sends permissive CORS headers so cross-origin requests work.

### 1. Database — MongoDB Atlas
Create a free **M0** cluster. Add a database user, allow network access from anywhere
(`0.0.0.0/0`), and copy the connection string
(`mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/`).

### 2. Push to GitHub
Push this repo to a **public** repository.

### 3. Backend → Render (deploy first, to get its URL)
- **New ▸ Blueprint**, point it at the repo. Render reads [`render.yaml`](./render.yaml) and
  builds the API-only image from [`Dockerfile.server`](./Dockerfile.server) (health check
  `/api/health`).
- Set the `MONGODB_URI` environment variable in the dashboard (kept out of git). Optionally set
  `MONGODB_DB` (defaults to `dogs`).
- Deploy → note the URL, e.g. `https://dogs-web-api.onrender.com`.

### 4. Frontend → Vercel
- **New Project** → import the repo → set **Root Directory** to `client`. Vercel reads
  [`client/vercel.json`](./client/vercel.json) (Vite framework + SPA rewrite).
- Add an environment variable **`VITE_API_BASE_URL`** = your Render backend URL (no trailing
  slash), e.g. `https://dogs-web-api.onrender.com`.
- Deploy → open the Vercel URL. That is the public app link.

> **Verify the backend image locally:**
> `docker build -f Dockerfile.server -t dogs-api . && docker run -p 8081:4000 -e MONGODB_URI=... dogs-api`
> then `curl localhost:8081/api/health`.

> **Note:** Render's free tier spins the service down after inactivity, so the first request after
> a while may take ~30–50 seconds to wake up. Subsequent requests are fast.

> **Alternatives:** [`Dockerfile`](./Dockerfile) is an all-in-one image (Go serves the API **and**
> the built client from one URL) if you'd rather deploy a single service. The Node backend can be
> deployed the same way via the root `npm run build` + `npm start` scripts.

## Project structure

```
dogs-web-api/
├── package.json          # root scripts: build / start / dev / test
├── render.yaml           # one-click deploy blueprint
├── .env.example          # required environment variables
├── dogs.json             # seed data
├── server/               # Express REST API
│   └── src/
│       ├── index.js          # bootstrap: connect DB, seed, listen
│       ├── app.js            # express app: routes + static client + errors
│       ├── db.js             # mongoose connection
│       ├── seed.js           # idempotent seed from dogs.json
│       ├── models/breed.js
│       ├── routes/breeds.js
│       ├── controllers/breeds.controller.js
│       └── middleware/       # validation + central error handler
│   └── tests/breeds.test.js
└── client/               # React + Vite + Tailwind SPA
    └── src/
        ├── api/dogs.js       # fetch wrapper
        ├── components/       # SearchBar, BreedForm, BreedRow, Toast, ConfirmDialog
        └── App.jsx
```

## Design notes & trade-offs

- **Single-origin deploy.** Serving the client from Express keeps the submission to one
  URL and avoids CORS. A split (static host + separate API) is a fine alternative but adds
  moving parts; kept as a documented option instead.
- **MongoDB over a JSON file.** The brief tests persistence explicitly. On free hosts the
  filesystem is ephemeral, so a JSON file would be wiped on redeploy — a database is the
  reliable choice, and the document shape maps cleanly onto the breed/sub-breed data.
- **Validation & consistent errors.** Names are normalised and validated server-side, with
  meaningful HTTP status codes and a single error envelope shape for the UI to handle.
- **Scope.** Focused on solid core CRUD + sub-breed management, search, tests and clear
  error handling rather than breadth. Auth was intentionally left out — the brief describes
  a single shared list with no user accounts.
