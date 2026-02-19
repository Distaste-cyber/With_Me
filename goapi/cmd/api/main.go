package main

import (
	"fmt"
	"net/http"

	"goapi/internal/handlers"
	"goapi/internal/tools"

	"os"

	"github.com/go-chi/chi"
	"github.com/go-chi/cors"
	"github.com/joho/godotenv"
	log "github.com/sirupsen/logrus"
)

func main() {

	log.SetReportCaller(true)
	var r *chi.Mux = chi.NewRouter()

	envErr := godotenv.Load()
	if envErr != nil {
		log.Fatal("Error loading .env file")
	}

	dbUrl := os.Getenv("DATABASE_URL")

	database, err := tools.NewDatabase(dbUrl)
	if err != nil {
		log.Fatal(err)
	}

	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:3000"}, // React app
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300, // 5 minutes
	}))

	h := handlers.Handler{DB: database.DB()}
	h.Handler(r)

	fmt.Println("Starting GO API service....")

	err = http.ListenAndServe("localhost:4000", r)

	if err != nil {
		log.Error(err)
	}
}
