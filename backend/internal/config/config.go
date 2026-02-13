package config

import (
	"fmt"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	ServerPort int
	DBPath     string
	Env        string
}

func Load() (*Config, error) {
	_ = godotenv.Load()

	port := 3001
	if p := os.Getenv("PORT"); p != "" {
		if _, err := fmt.Sscanf(p, "%d", &port); err != nil {
			port = 3001
		}
	}

	dbPath := "./fish.db"
	if path := os.Getenv("DB_PATH"); path != "" {
		dbPath = path
	}

	env := "development"
	if e := os.Getenv("ENV"); e != "" {
		env = e
	}

	return &Config{
		ServerPort: port,
		DBPath:     dbPath,
		Env:        env,
	}, nil
}
