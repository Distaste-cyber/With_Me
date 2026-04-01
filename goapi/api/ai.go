package api

import (
	"encoding/json"
	"goapi/internal/tools"
	"net/http"
	"time"
)

type CoinBalanceParams struct {
	Username string
}

type CoinBalanceResponse struct {
	Code    int
	Balance int64
}

type Error struct {
	Code int

	Message string
}

type CreateUserParam struct {
	Username string
	Email    string
	Password string
}

type CreateUserResponse struct {
	Id        uint
	Username  string
	Email     string
	CreatedAt time.Time
	UpdatedAt time.Time
}

type GetUserResponse struct {
	Id        uint
	Username  string
	Email     string
	CreatedAt time.Time
}

type GetUserPageResponse struct {
	Id        uint
	Username  string
	Email     string
	CreatedAt time.Time
	Posts     []tools.Post
	Reactions []tools.Reaction
}

type CreatePostParam struct {
	Title      string
	MediaTitle string
	MediaLink  string
	MediaImage string
	Rating     string
	Body       string
}

type CreatePostResponse struct {
	ID         uint
	Title      string
	MediaTitle string
	MediaLink  string
	MediaImage string
	Rating     string
	Body       string
	UserID     uint
	Reactions  []Reaction
	CreatedAt  time.Time
	UpdatedAt  time.Time
}

type GetPostResponse struct {
	ID         uint
	Title      string
	MediaTitle string
	MediaLink  string
	MediaImage string
	Rating     string
	Body       string
	UserID     uint
	Author     GetUserResponse
	Reactions  []Reaction
	CreatedAt  time.Time
	UpdatedAt  time.Time
}

type Reaction struct {
	ID     uint
	PostID uint
	UserID uint
	Type   string
}

type PostLikeUpdateParam struct {
	ID       uint
	Reaction string
}

type LoginParam struct {
	Email    string
	Password string
}

type LoginResponse struct {
	AccessToken string
}

func WriteError(w http.ResponseWriter, message string, code int) {
	resp := Error{
		Code:    code,
		Message: message,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)

	json.NewEncoder(w).Encode(resp)
}

var (
	RequestErrorHandler = func(w http.ResponseWriter, err error) {
		WriteError(w, err.Error(), http.StatusBadRequest)
	}

	InternalErrorHandler = func(w http.ResponseWriter) {
		WriteError(w, "An Unexpected Error Occured.", http.StatusInternalServerError)
	}
)
