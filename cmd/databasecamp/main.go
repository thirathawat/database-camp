// Command databasecamp serves the Database Camp web app and its API. Its admin
// and seed commands prepare the database.
package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"os"
	"os/signal"
	"syscall"

	"github.com/thirathawat/database-camp/internal/learner"
	"github.com/thirathawat/database-camp/internal/mongodb"
)

// errUsage explains the commands.
var errUsage = errors.New(`usage:
  databasecamp                serve the site
  databasecamp admin EMAIL    make the account with this address an admin
  databasecamp seed [FOLDER]  load the starting content, by default from ` + defaultContentDir)

const defaultContentDir = "content"

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	err := run(ctx, os.Args[1:], os.Getenv, os.Stdout)
	stop()
	if err != nil {
		reportFailure(os.Stderr, err)
		os.Exit(1)
	}
}

// reportFailure writes to output why the program stopped.
func reportFailure(output io.Writer, err error) {
	if errors.Is(err, errUsage) {
		// A log would put the lines of the usage on one line. There is nobody to
		// tell when the output is broken.
		_, _ = fmt.Fprintln(output, err)
		return
	}
	slog.New(slog.NewTextHandler(output, nil)).Error("databasecamp stopped", "error", err)
}

// run does what args ask for and writes what a person should know to output.
func run(ctx context.Context, args []string, getenv func(string) string, output io.Writer) error {
	command, err := parseCommand(args)
	if err != nil {
		return err
	}
	config, err := readConfig(getenv)
	if err != nil {
		return err
	}
	database, err := mongodb.Open(ctx, config.mongodbURI, config.mongodbDatabase)
	if err != nil {
		return err
	}
	err = command(ctx, config, database, output)
	return errors.Join(err, database.Close(context.WithoutCancel(ctx)))
}

// command is one of the things that the program can do.
type command func(ctx context.Context, config config, database *mongodb.Database, output io.Writer) error

func parseCommand(args []string) (command, error) {
	switch {
	case len(args) == 0:
		return serve, nil
	case args[0] == "admin" && len(args) == 2:
		return appointAdmin(args[1]), nil
	case args[0] == "seed" && len(args) == 1:
		return seed(defaultContentDir), nil
	case args[0] == "seed" && len(args) == 2:
		return seed(args[1]), nil
	default:
		return nil, errUsage
	}
}

func appointAdmin(email string) command {
	return func(ctx context.Context, _ config, database *mongodb.Database, output io.Writer) error {
		if err := newAccounts(database).AppointAdmin(ctx, email); err != nil {
			return fmt.Errorf("appoint %s: %w", email, err)
		}
		_, err := fmt.Fprintf(output, "%s is an admin now.\n", email)
		return err
	}
}

func newAccounts(database *mongodb.Database) *learner.Accounts {
	return learner.NewAccounts(database.Learners(), database.Sessions(), database.SignInTries(), now)
}
