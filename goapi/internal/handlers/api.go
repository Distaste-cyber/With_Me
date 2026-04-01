package handlers

import (
	"goapi/internal/middleware"

	"github.com/go-chi/chi"
	chimiddle "github.com/go-chi/chi/middleware"
	"gorm.io/gorm"
)

type Handler struct {
	DB *gorm.DB
}

func (h *Handler) Handler(r *chi.Mux) {
	r.Use(chimiddle.StripSlashes)

	r.Route("/account", func(router chi.Router) {
		router.Use(middleware.JWTAuth)
	})

	r.Route("/posts", func(router chi.Router) {
		router.Use(middleware.JWTAuth)
		router.Post("/", h.CreatePost)
		router.Get("/", h.GetPosts)
		router.Get("/{id}", h.GetPostByID)
		router.Delete("/{id}", h.DeletePostByID)
		router.Patch("/{id}", h.UpdatePostByID)
		router.Patch("/reaction", h.UpdatePostReaction)
	})

	r.Route("/users", func(router chi.Router) {
		router.Post("/", h.CreateUser)
		router.Post("/login", h.LoginUser)
		router.Group(func(protected chi.Router) {
			protected.Use(middleware.JWTAuth)
			protected.Get("/", h.GetUsers)
			protected.Get("/{id}", h.GetUserByID)
			protected.Get("/{id}/posts", h.GetPostsByUserID)
			protected.Get("/{id}/page", h.GetUserPageData)
		})
	})
}
