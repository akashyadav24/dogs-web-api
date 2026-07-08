package dogs

import (
	"context"
	"errors"
	"regexp"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// MongoStore persists breeds in a MongoDB collection.
type MongoStore struct {
	col *mongo.Collection
}

// NewMongoStore returns a store backed by the "breeds" collection and ensures a
// unique index on `name` (so duplicate breeds are rejected at the database level).
func NewMongoStore(db *mongo.Database) (*MongoStore, error) {
	col := db.Collection("breeds")
	_, err := col.Indexes().CreateOne(context.Background(), mongo.IndexModel{
		Keys:    bson.D{{Key: "name", Value: 1}},
		Options: options.Index().SetUnique(true),
	})
	if err != nil {
		return nil, err
	}
	return &MongoStore{col: col}, nil
}

func ensureSubBreeds(b *Breed) {
	if b.SubBreeds == nil {
		b.SubBreeds = []string{}
	}
}

func (s *MongoStore) List(ctx context.Context, search string) ([]Breed, error) {
	filter := bson.M{}
	if search != "" {
		rx := primitive.Regex{Pattern: regexp.QuoteMeta(search), Options: "i"}
		filter = bson.M{"$or": []bson.M{{"name": rx}, {"subBreeds": rx}}}
	}

	cur, err := s.col.Find(ctx, filter, options.Find().SetSort(bson.D{{Key: "name", Value: 1}}))
	if err != nil {
		return nil, err
	}

	breeds := []Breed{}
	if err := cur.All(ctx, &breeds); err != nil {
		return nil, err
	}
	for i := range breeds {
		ensureSubBreeds(&breeds[i])
	}
	return breeds, nil
}

func (s *MongoStore) Get(ctx context.Context, name string) (Breed, error) {
	var b Breed
	err := s.col.FindOne(ctx, bson.M{"name": name}).Decode(&b)
	if errors.Is(err, mongo.ErrNoDocuments) {
		return Breed{}, &APIError{Status: 404, Message: "Breed not found: " + name}
	}
	if err != nil {
		return Breed{}, err
	}
	ensureSubBreeds(&b)
	return b, nil
}

func (s *MongoStore) Exists(ctx context.Context, name string) (bool, error) {
	count, err := s.col.CountDocuments(ctx, bson.M{"name": name})
	return count > 0, err
}

func (s *MongoStore) Create(ctx context.Context, b Breed) error {
	ensureSubBreeds(&b)
	now := time.Now().UTC()
	b.CreatedAt = now
	b.UpdatedAt = now
	_, err := s.col.InsertOne(ctx, b)
	if mongo.IsDuplicateKeyError(err) {
		return &APIError{Status: 409, Message: "Breed already exists: " + b.Name}
	}
	return err
}

func (s *MongoStore) Replace(ctx context.Context, oldName string, b Breed) error {
	ensureSubBreeds(&b)
	res, err := s.col.UpdateOne(ctx,
		bson.M{"name": oldName},
		bson.M{"$set": bson.M{"name": b.Name, "subBreeds": b.SubBreeds, "updatedAt": time.Now().UTC()}},
	)
	if mongo.IsDuplicateKeyError(err) {
		return &APIError{Status: 409, Message: "Breed already exists: " + b.Name}
	}
	if err != nil {
		return err
	}
	if res.MatchedCount == 0 {
		return &APIError{Status: 404, Message: "Breed not found: " + oldName}
	}
	return nil
}

func (s *MongoStore) Delete(ctx context.Context, name string) error {
	res, err := s.col.DeleteOne(ctx, bson.M{"name": name})
	if err != nil {
		return err
	}
	if res.DeletedCount == 0 {
		return &APIError{Status: 404, Message: "Breed not found: " + name}
	}
	return nil
}

func (s *MongoStore) Count(ctx context.Context) (int64, error) {
	return s.col.EstimatedDocumentCount(ctx)
}

func (s *MongoStore) SeedMany(ctx context.Context, breeds []Breed) error {
	now := time.Now().UTC()
	docs := make([]any, len(breeds))
	for i, b := range breeds {
		ensureSubBreeds(&b)
		b.CreatedAt = now
		b.UpdatedAt = now
		docs[i] = b
	}
	_, err := s.col.InsertMany(ctx, docs, options.InsertMany().SetOrdered(false))
	return err
}
