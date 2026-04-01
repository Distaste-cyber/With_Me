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

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(post)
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
		Select("id, title, media_title, media_link, media_image, rating, body, user_id, likes, dislikes, created_at, updated_at").
		Preload("Author", func(db *gorm.DB) *gorm.DB {
			return db.Select("id, username, email, created_at")
		}).
		Preload("Reactions", func(db *gorm.DB) *gorm.DB {
			return db.Select("id, user_id, post_id, type")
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
		Select("id, title, media_title, media_link, media_image, rating, body, user_id, likes, dislikes, created_at, updated_at").
		Preload("Author", func(db *gorm.DB) *gorm.DB {
			return db.Select("id, username, email, created_at")
		}).
		Preload("Reactions").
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
		Select("id, title, media_title, media_link, media_image, rating, body, user_id, likes, dislikes, created_at, updated_at").
		Preload("Author", func(db *gorm.DB) *gorm.DB {
			return db.Select("id, username, email, created_at")
		}).
		Preload("Reactions", func(db *gorm.DB) *gorm.DB {
			return db.Select("id, user_id, post_id, type")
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

func (h *Handler) UpdatePostReaction(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPatch {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var payload api.PostLikeUpdateParam
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	userID, ok := r.Context().Value(middleware.UserIDkey).(uint)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var post tools.Post
	if err := h.DB.First(&post, payload.ID).Error; err != nil {
		http.Error(w, "Post not found", http.StatusNotFound)
		return
	}

	err := h.DB.Transaction(func(tx *gorm.DB) error {

		var reaction tools.Reaction
		err := tx.
			Where("user_id = ? AND post_id = ?", userID, post.ID).
			First(&reaction).Error

		if errors.Is(err, gorm.ErrRecordNotFound) {

			if err := tx.Create(&tools.Reaction{
				UserID: userID,
				PostID: post.ID,
				Type:   payload.Reaction,
			}).Error; err != nil {
				return err
			}

			// increment correct counter
			if payload.Reaction == "like" {
				return tx.Model(&post).
					UpdateColumn("likes", gorm.Expr("likes + ?", 1)).Error
			}

			return tx.Model(&post).
				UpdateColumn("dislikes", gorm.Expr("dislikes + ?", 1)).Error
		}

		if err != nil {
			return err
		}

		// 2️⃣ Same reaction → toggle off (delete + decrement)
		if reaction.Type == payload.Reaction {

			if err := tx.Delete(&reaction).Error; err != nil {
				return err
			}

			if payload.Reaction == "like" {
				return tx.Model(&post).
					UpdateColumn("likes", gorm.Expr("likes - ?", 1)).Error
			}

			return tx.Model(&post).
				UpdateColumn("dislikes", gorm.Expr("dislikes - ?", 1)).Error
		}

		// 3️⃣ Different reaction → switch

		// decrement old
		if reaction.Type == "like" {
			if err := tx.Model(&post).
				UpdateColumn("likes", gorm.Expr("likes - ?", 1)).Error; err != nil {
				return err
			}
		} else {
			if err := tx.Model(&post).
				UpdateColumn("dislikes", gorm.Expr("dislikes - ?", 1)).Error; err != nil {
				return err
			}
		}

		// update reaction type
		if err := tx.Model(&reaction).
			Update("type", payload.Reaction).Error; err != nil {
			return err
		}

		// increment new
		if payload.Reaction == "like" {
			return tx.Model(&post).
				UpdateColumn("likes", gorm.Expr("likes + ?", 1)).Error
		}

		return tx.Model(&post).
			UpdateColumn("dislikes", gorm.Expr("dislikes + ?", 1)).Error
	})

	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}

	w.WriteHeader(http.StatusOK)
}
