package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"github.com/akashyadav24/dogs-web-api-go/internal/dogs"
)

func main() {
	loadDotEnv()

	uri := os.Getenv("MONGODB_URI")
	if uri == "" {
		log.Fatal("MONGODB_URI is not set. Copy .env.example to .env and configure it.")
	}
	port := getenv("PORT", "4000")
	dbName := getenv("MONGODB_DB", "dogs")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	client, err := mongo.Connect(ctx, options.Client().ApplyURI(uri))
	if err != nil {
		log.Fatalf("failed to connect to MongoDB: %v", err)
	}
	if err := client.Ping(ctx, nil); err != nil {
		log.Fatalf("failed to reach MongoDB: %v", err)
	}
	log.Println("Connected to MongoDB")

	store, err := dogs.NewMongoStore(client.Database(dbName))
	if err != nil {
		log.Fatalf("failed to initialise store: %v", err)
	}

	// Locate dogs.json (walks up from the working directory).
	seedPath, err := dogs.FindUp("dogs.json")
	if err != nil {
		log.Fatalf("could not locate dogs.json: %v", err)
	}
	seeded, count, err := dogs.SeedIfEmpty(context.Background(), store, seedPath)
	if err != nil {
		log.Fatalf("failed to seed database: %v", err)
	}
	if seeded {
		log.Printf("Seeded database with %d breeds from dogs.json", count)
	} else {
		log.Printf("Database already has %d breeds — skipping seed", count)
	}

	// Serve the built React client from the repo's client/dist, if present.
	clientDir := os.Getenv("CLIENT_DIR")
	if clientDir == "" {
		clientDir = filepath.Join(filepath.Dir(seedPath), "client", "dist")
	}

	handler := dogs.NewHandler(store)
	router := dogs.NewRouter(handler, clientDir)

	log.Printf("Dogs Web API (Go) listening on port %s", port)
	if err := http.ListenAndServe(":"+port, router); err != nil {
		log.Fatal(err)
	}
}

func getenv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

// loadDotEnv is a tiny, dependency-free .env loader. It reads the repo-root .env
// (found by walking up) and sets any variables not already present in the
// environment. In production (Render) there is no .env file and this is a no-op.
func loadDotEnv() {
	path, err := dogs.FindUp(".env")
	if err != nil {
		return
	}
	data, err := os.ReadFile(path)
	if err != nil {
		return
	}
	for _, line := range strings.Split(string(data), "\n") {
		line = strings.TrimSpace(line)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		key, val, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		key, val = strings.TrimSpace(key), strings.TrimSpace(val)
		if _, exists := os.LookupEnv(key); !exists {
			_ = os.Setenv(key, val)
		}
	}
}
