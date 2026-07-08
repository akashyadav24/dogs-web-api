package dogs

import "context"

// Store is the persistence contract for breeds. MongoStore is the production
// implementation; tests use a lightweight in-memory implementation. Keeping this
// as an interface lets the HTTP handlers be tested without a running database.
type Store interface {
	List(ctx context.Context, search string) ([]Breed, error)
	Get(ctx context.Context, name string) (Breed, error)
	Exists(ctx context.Context, name string) (bool, error)
	Create(ctx context.Context, b Breed) error
	// Replace overwrites the breed currently stored under oldName with b
	// (b.Name may differ, i.e. a rename).
	Replace(ctx context.Context, oldName string, b Breed) error
	Delete(ctx context.Context, name string) error
	Count(ctx context.Context) (int64, error)
	SeedMany(ctx context.Context, breeds []Breed) error
}
