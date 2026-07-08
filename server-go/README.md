# Dogs Web API — Go backend

An alternative implementation of the same REST API as the Node/Express server
([`../server`](../server)), written in **Go** using only the standard library
(`net/http` with Go 1.22+ method-based routing) plus the official **MongoDB Go
driver**. It is a drop-in replacement: same endpoints, same JSON shapes, same
validation and status codes, and it serves the same built React client from
[`../client/dist`](../client).

## Why it exists
The core solution is the Node backend. This Go version is included to demonstrate
the same design in a second language/ecosystem — a small, dependency-light,
idiomatic Go service.

## Requirements
- **Go 1.23+**
- A **MongoDB** connection string (local, Docker, or Atlas) — the same
  `MONGODB_URI` used by the Node server. Both backends can share one database.

## Run it
From the repository root, with `.env` configured (see [`../.env.example`](../.env.example)):

```bash
cd server-go
go run .
```

The server reads the repo-root `.env` automatically (walking up the directory
tree) and listens on `PORT` (default `4000`). To run it alongside the Node server
without a port clash:

```bash
PORT=4001 go run .
```

Build a binary instead:

```bash
cd server-go
go build -o dogs-web-api-go .
./dogs-web-api-go
```

## Configuration
| Variable      | Default | Purpose                                            |
|---------------|---------|----------------------------------------------------|
| `MONGODB_URI` | —       | MongoDB connection string (required)               |
| `MONGODB_DB`  | `dogs`  | Database name                                      |
| `PORT`        | `4000`  | HTTP listen port                                   |
| `CLIENT_DIR`  | `../client/dist` | Directory of the built React client to serve |

## Tests
Handler tests run against an in-memory `Store` implementation, so **no database is
required**:

```bash
cd server-go
go test ./...
```

## Package layout
```
server-go/
├── main.go                     # bootstrap: env, Mongo connect, seed, serve
└── internal/dogs/
    ├── breed.go                # Breed model + name normalisation/validation
    ├── store.go                # Store interface (persistence contract)
    ├── mongostore.go           # MongoDB-backed Store
    ├── handler.go              # HTTP handlers + route registration
    ├── router.go               # mux assembly, static/SPA serving, middleware
    ├── response.go             # JSON + error-envelope helpers, APIError
    ├── seed.go                 # idempotent seed from dogs.json + FindUp
    └── handler_test.go         # handler tests with an in-memory store
```

## Design notes
- **Interface-based store.** `Store` is an interface; `MongoStore` is the real
  implementation and tests use an in-memory fake. This keeps the HTTP layer fully
  testable without spinning up a database.
- **Standard-library routing.** Go 1.22's `net/http` supports method + path-value
  patterns (`GET /api/breeds/{name}`), so no third-party router is needed.
- **Single origin.** Like the Node server, Go serves both `/api` and the built
  client, with an SPA fallback, from one port — one URL to deploy.

For the full API reference, data model and deployment notes, see the
[root README](../README.md).
