package config

import "os"

type Config struct {
	Port        string
	DatabaseURL string
}

func Load() *Config {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8090"
	}

	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		databaseURL = "postgres://postgres:postgres@localhost:5432/docsflow?sslmode=disable"
	}

	return &Config{
		Port:        port,
		DatabaseURL: databaseURL,
	}
}
