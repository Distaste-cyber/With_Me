package handlers

import (
	"encoding/json"
	"goapi/api"
	"goapi/internal/middleware"
	"goapi/internal/tools"
	"net/http"
	"strconv"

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

	var posts []api.CreatePostResponse
	result := h.DB.Model(&tools.Post{}).Select(`id, title, media_title, media_link, 
	media_image, rating, body, user_id`).Scan(&posts)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	var response []api.CreatePostResponse = posts

	w.Header().Set("Content-Type", "application/json")
	err := json.NewEncoder(w).Encode(response)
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
	}

	var post api.CreatePostResponse
	result := h.DB.
		Model(&tools.Post{}).
		Where("id = ?", id).
		Select("id, title, media_title, media_link, media_image, rating, body, user_id").
		Scan(&post)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	var response api.CreatePostResponse = post

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(response)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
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

	var posts []api.CreatePostResponse
	result := h.DB.
		Model(&tools.Post{}).
		Where("user_id = ?", UserID).
		Select("id, title, media_title, media_link, media_image, rating, body, user_id").
		Scan(&posts)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	var response []api.CreatePostResponse = posts

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(response)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
}
