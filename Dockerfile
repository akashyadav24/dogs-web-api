# Multi-stage build: compile the React client and the Go server, then ship a
# tiny image that runs the Go binary and serves the built client + /api.

# ---- Stage 1: build the React client ----
FROM node:20-alpine AS client
WORKDIR /client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# ---- Stage 2: build the Go server (static binary) ----
FROM golang:1.23-alpine AS server
WORKDIR /src
COPY server-go/go.mod server-go/go.sum ./
RUN go mod download
COPY server-go/ ./
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/server .

# ---- Stage 3: minimal runtime ----
FROM alpine:3.20
# ca-certificates is required for the TLS connection to MongoDB Atlas.
RUN apk add --no-cache ca-certificates
WORKDIR /app
COPY --from=server /out/server ./server
COPY --from=client /client/dist ./client/dist
COPY dogs.json ./dogs.json
ENV NODE_ENV=production
# Render provides $PORT at runtime; the server falls back to 4000 locally.
EXPOSE 4000
CMD ["./server"]
