package handlers

import (
	"encoding/json"
	"errors"
	"goapi/api"
	"goapi/internal/middleware"
	"goapi/internal/tools"
	"net/http"
	"strconv"

	"gorm.io/gorm"

	"github.com/go-chi/chi"
	log "github.com/sirupsen/logrus"
)

func (h *Handler) CreatePost(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var param api.CreatePostParam
	err := json.NewDecoder(r.Body).Decode(&param)

	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}

	userID := r.Context().Value(middleware.UserIDkey).(uint)

	post := tools.Post{
		Title:      param.Title,
		MediaTitle: param.MediaTitle,
		MediaLink:  param.MediaLink,
		MediaImage: param.MediaImage,
		Rating:     param.Rating,
		Body:       param.Body,
		UserID:     userID,
	}
	result := h.DB.Create(&post)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	var response = api.CreatePostResponse{
		ID:         post.ID,
		Title:      post.Title,
		MediaTitle: post.MediaTitle,
		MediaLink:  post.MediaLink,
		MediaImage: post.MediaImage,
		Rating:     post.Rating,
		Body:       post.Body,
		UserID:     post.UserID,
	}

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(response)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}

}

func (h *Handler) GetPosts(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var posts []tools.Post
	result := h.DB.
		Select("id, title, media_title, media_link, media_image, rating, body, user_id").
		Preload("Author", func(db *gorm.DB) *gorm.DB {
			return db.Select("id, username, email")
		}).
		Find(&posts)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	w.Header().Set("Content-Type", "application/json")
	err := json.NewEncoder(w).Encode(posts)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
}

func (h *Handler) GetPostByID(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	idParam := chi.URLParam(r, "id")

	id, err := strconv.Atoi(idParam)

	if err != nil {
		http.Error(w, "Invalid Post ID", http.StatusBadRequest)
		return
	}

	var post tools.Post
	result := h.DB.
		Model(&tools.Post{}).
		Where("id = ?", id).
		Select("id, title, media_title, media_link, media_image, rating, body, user_id").
		Preload("Author", func(db *gorm.DB) *gorm.DB {
			return db.Select("id, username")
		}).
		First(&post)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(post)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
}

func (h *Handler) DeletePostByID(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	idParam := chi.URLParam(r, "id")

	id, err := strconv.Atoi(idParam)

	if err != nil {
		http.Error(w, "Invalid Post ID", http.StatusBadRequest)
		return
	}

	userID, ok := r.Context().Value(middleware.UserIDkey).(uint)
	if !ok {
		http.Error(w, "user not authenticated", http.StatusUnauthorized)
		return
	}

	result := h.DB.
		Where("id = ? AND user_id = ?", id, userID).
		Delete(&tools.Post{})

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
		return
	}

	if result.RowsAffected == 0 {
		http.Error(w, "post not found or not authorized", http.StatusNotFound)
		return
	}

	w.WriteHeader(http.StatusNoContent)

}

func (h *Handler) UpdatePostByID(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPatch {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	idParam := chi.URLParam(r, "id")
	id, err := strconv.Atoi(idParam)
	if err != nil {
		http.Error(w, "Invalid post ID", http.StatusBadRequest)
		return
	}

	var updatedPost api.CreatePostParam
	if err := json.NewDecoder(r.Body).Decode(&updatedPost); err != nil {
		http.Error(w, "Invalid post body", http.StatusBadRequest)
		return
	}

	userID, ok := r.Context().Value(middleware.UserIDkey).(uint)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var post tools.Post
	result := h.DB.
		Where("id = ? AND user_id = ?", id, userID).
		First(&post)

	if result.Error != nil {
		if errors.Is(result.Error, gorm.ErrRecordNotFound) {
			http.Error(w, "Post not found or not authorized", http.StatusNotFound)
			return
		}
		log.Error(result.Error)
		api.InternalErrorHandler(w)
		return
	}

	update := map[string]interface{}{
		"title":       updatedPost.Title,
		"media_title": updatedPost.MediaTitle,
		"media_link":  updatedPost.MediaLink,
		"media_image": updatedPost.MediaImage,
		"rating":      updatedPost.Rating,
		"body":        updatedPost.Body,
	}

	if err := h.DB.Model(&post).Updates(update).Error; err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}

	// Reload updated post
	if err := h.DB.First(&post, post.ID).Error; err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(post)
}

func (h *Handler) GetPostsByUserID(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var userIdParam = chi.URLParam(r, "id")

	UserID, err := strconv.Atoi(userIdParam)

	if err != nil {
		http.Error(w, "Invalid Post ID", http.StatusBadRequest)
	}

	var posts []tools.Post
	result := h.DB.
		Model(&tools.Post{}).
		Where("user_id = ?", UserID).
		Select("id, title, media_title, media_link, media_image, rating, body, user_id").
		Preload("Author", func(db *gorm.DB) *gorm.DB {
			return db.Select("id, username")
		}).
		Find(&posts)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(posts)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
}
