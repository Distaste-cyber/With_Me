package handlers

import (
	"encoding/json"
	"goapi/api"
	"goapi/internal/tools"
	"net/http"

	"strconv"

	"github.com/go-chi/chi"
	log "github.com/sirupsen/logrus"
)

func (h *Handler) CreateUser(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var param api.CreateUserParam
	err := json.NewDecoder(r.Body).Decode(&param)

	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
	var hash string
	hash, err = tools.HashPassword(param.Password)
	if err != nil {
		log.Error("Issue Doing Hash")
	}

	result := h.DB.Create(&tools.User{Username: param.Username, Email: param.Email, Hash: hash})

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	var user tools.User
	result = h.DB.First(&user, "email = ?", param.Email)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	var response = api.CreateUserResponse{
		Id:        user.ID,
		Username:  user.Username,
		Email:     user.Email,
		CreatedAt: user.CreatedAt,
		UpdatedAt: user.UpdatedAt,
	}

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(response)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}

}

func (h *Handler) LoginUser(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var param api.LoginParam
	err := json.NewDecoder(r.Body).Decode(&param)

	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}

	var user tools.User
	result := h.DB.First(&user, "email = ?", param.Email)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	hash := user.Hash

	passwordCorrect := tools.CheckPassword(param.Password, hash)

	if !passwordCorrect {
		api.WriteError(w, "Invalid Email or Password", http.StatusUnauthorized)
	}

	token, err := tools.GenerateJWT(user.ID)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
	}

	var response = api.LoginResponse{
		AccessToken: token,
	}

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(response)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
}

func (h *Handler) GetUsers(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var users []api.CreateUserResponse
	result := h.DB.Model(&tools.User{}).Limit(10).Find(&users)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	w.Header().Set("Content-Type", "application/json")
	err := json.NewEncoder(w).Encode(users)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
}

func (h *Handler) GetUserByID(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	idParam := chi.URLParam(r, "id")

	id, err := strconv.Atoi(idParam)

	if err != nil {
		http.Error(w, "Invalid User ID", http.StatusBadRequest)
	}

	var user api.CreateUserResponse
	result := h.DB.Model(&tools.User{}).
		Where("id = ?", id).Find(&user)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	var response api.CreateUserResponse = user

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(response)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
}

func (h *Handler) GetUserPageData(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var userIdParam = chi.URLParam(r, "id")

	UserID, err := strconv.Atoi(userIdParam)

	if err != nil {
		http.Error(w, "Invalid User ID", http.StatusBadRequest)
	}

	var user tools.User
	result := h.DB.Preload("Posts").Preload("Reactions").First(&user, UserID)

	if result.Error != nil {
		log.Error(result.Error)
		api.InternalErrorHandler(w)
	}

	var response = api.GetUserPageResponse{
		Id:        user.ID,
		Email:     user.Email,
		Username:  user.Username,
		CreatedAt: user.CreatedAt,
		Posts:     user.Posts,
		Reactions: user.Reactions,
	}

	w.Header().Set("Content-Type", "application/json")
	err = json.NewEncoder(w).Encode(response)
	if err != nil {
		log.Error(err)
		api.InternalErrorHandler(w)
		return
	}
}
