package main

import (
	"log"
	"net/http"

	"docsflow-backend/internal/config"
	"docsflow-backend/internal/db"
	httpapi "docsflow-backend/internal/http"
)

func main() {
	cfg := config.Load()

	database, err := db.NewPostgres(cfg)
	if err != nil {
		log.Fatalf("database bootstrap failed: %v", err)
	}
	sqlDB, err := database.DB()
	if err != nil {
		log.Fatalf("database low-level handle failed: %v", err)
	}
	defer sqlDB.Close()

	handler := httpapi.NewServer(database).Routes()
	log.Printf("Starting backend API on :%s", cfg.Port)
	if err := http.ListenAndServe(":"+cfg.Port, handler); err != nil {
		log.Fatal(err)
	}
}
