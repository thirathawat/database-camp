package main

import (
	"cmp"
	"fmt"
	"strconv"
)

// config is what the environment sets.
type config struct {
	port            string
	webDir          string
	mongodbURI      string
	mongodbDatabase string
	allowsHTTP      bool
}

func readConfig(getenv func(string) string) (config, error) {
	allowsHTTP, err := strconv.ParseBool(cmp.Or(getenv("ALLOW_HTTP"), "false"))
	if err != nil {
		return config{}, fmt.Errorf("read ALLOW_HTTP: %w", err)
	}
	return config{
		port:            cmp.Or(getenv("PORT"), "8080"),
		webDir:          cmp.Or(getenv("WEB_DIR"), "dist"),
		mongodbURI:      cmp.Or(getenv("MONGODB_URI"), "mongodb://127.0.0.1:27017"),
		mongodbDatabase: cmp.Or(getenv("MONGODB_DATABASE"), "databasecamp"),
		allowsHTTP:      allowsHTTP,
	}, nil
}
