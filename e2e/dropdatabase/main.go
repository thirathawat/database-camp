// Command dropdatabase empties the database of the browser tests, so that every
// run begins with the starting content.
package main

import (
	"context"
	"errors"
	"fmt"
	"os"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

func main() {
	if err := drop(os.Getenv("MONGODB_URI"), os.Getenv("MONGODB_DATABASE")); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func drop(uri, name string) error {
	if !strings.HasSuffix(name, "_e2e") {
		return fmt.Errorf("%q is not a database of the browser tests: its name has to end in _e2e", name)
	}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	client, err := mongo.Connect(options.Client().ApplyURI(uri))
	if err != nil {
		return err
	}
	return errors.Join(client.Database(name).Drop(ctx), client.Disconnect(ctx))
}
