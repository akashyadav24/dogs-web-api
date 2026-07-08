package dogs

import (
	"context"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
)

// SeedIfEmpty loads dogs.json into the store, but only when the store is empty.
// This keeps startup idempotent: initial data is loaded once and user edits are
// never overwritten on restart (satisfying the persistence requirement).
func SeedIfEmpty(ctx context.Context, store Store, seedPath string) (seeded bool, count int, err error) {
	existing, err := store.Count(ctx)
	if err != nil {
		return false, 0, err
	}
	if existing > 0 {
		return false, int(existing), nil
	}

	raw, err := os.ReadFile(seedPath)
	if err != nil {
		return false, 0, err
	}

	var data map[string][]string
	if err := json.Unmarshal(raw, &data); err != nil {
		return false, 0, err
	}

	breeds := make([]Breed, 0, len(data))
	for name, subs := range data {
		cleaned := make([]string, 0, len(subs))
		for _, s := range subs {
			cleaned = append(cleaned, strings.ToLower(strings.TrimSpace(s)))
		}
		breeds = append(breeds, Breed{
			Name:      strings.ToLower(strings.TrimSpace(name)),
			SubBreeds: cleaned,
		})
	}

	if err := store.SeedMany(ctx, breeds); err != nil {
		return false, 0, err
	}
	return true, len(breeds), nil
}

// FindUp walks up from the current working directory looking for a file/dir with
// the given name, returning its absolute path. Used to locate dogs.json and .env
// regardless of where the binary is started from.
func FindUp(name string) (string, error) {
	dir, err := os.Getwd()
	if err != nil {
		return "", err
	}
	for {
		candidate := filepath.Join(dir, name)
		if _, err := os.Stat(candidate); err == nil {
			return candidate, nil
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			return "", os.ErrNotExist
		}
		dir = parent
	}
}
