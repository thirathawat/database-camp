package mongodb

import (
	"context"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"

	"github.com/thirathawat/database-camp/internal/learner"
)

// SignInTryStore counts the tries to sign in to each address. MongoDB deletes a
// count some time after its window is over.
type SignInTryStore struct {
	collection *mongo.Collection
}

// SignInTries returns the storage of tries to sign in.
func (d *Database) SignInTries() SignInTryStore {
	return SignInTryStore{d.database.Collection(signInTriesCollection)}
}

// signInTriesRecord is the part of the tries of an address that Add reads.
type signInTriesRecord struct {
	Count int `bson:"count"`
}

// Add counts try and returns how many tries the window of its address holds with
// it.
func (s SignInTryStore) Add(ctx context.Context, try learner.SignInTry) (int, error) {
	// A new document has no expiresAt, which also compares as not after try.At.
	isOpen := bson.D{{Key: "$gt", Value: bson.A{"$expiresAt", try.At}}}
	update := mongo.Pipeline{{{Key: "$set", Value: bson.D{
		{Key: "count", Value: bson.D{{Key: "$cond", Value: bson.A{isOpen, bson.D{{Key: "$add", Value: bson.A{"$count", 1}}}, 1}}}},
		{Key: "expiresAt", Value: bson.D{{Key: "$cond", Value: bson.A{isOpen, "$expiresAt", try.At.Add(try.Window)}}}},
	}}}}
	// NOTE: the filter has to stay the ID alone. MongoDB then repeats an upsert
	// that loses to another one, instead of reporting a duplicate key.
	upsert := options.FindOneAndUpdate().SetUpsert(true).SetReturnDocument(options.After)
	var record signInTriesRecord
	if err := s.collection.FindOneAndUpdate(ctx, byID(try.AddressHash), update, upsert).Decode(&record); err != nil {
		return 0, err
	}
	return record.Count, nil
}

// Delete forgets the tries of the address, if there are any.
func (s SignInTryStore) Delete(ctx context.Context, addressHash string) error {
	_, err := s.collection.DeleteOne(ctx, byID(addressHash))
	return err
}
