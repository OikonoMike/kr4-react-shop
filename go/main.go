package main

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"
)

type User struct {
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Salt      string    `json:"salt"`
	Hash      string    `json:"hash"`
	CreatedAt time.Time `json:"createdAt"`
}

type Store struct {
	mu    sync.Mutex
	users map[string]User
	path  string
}

type Session struct {
	mu     sync.Mutex
	tokens map[string]string
}

func NewStore(path string) *Store {
	store := &Store{users: map[string]User{}, path: path}
	data, err := os.ReadFile(path)
	if err != nil {
		return store
	}
	var list []User
	if json.Unmarshal(data, &list) == nil {
		for _, user := range list {
			store.users[strings.ToLower(user.Email)] = user
		}
	}
	return store
}

func (s *Store) saveLocked() error {
	list := make([]User, 0, len(s.users))
	for _, user := range s.users {
		list = append(list, user)
	}
	sort.Slice(list, func(i, j int) bool { return list[i].CreatedAt.Before(list[j].CreatedAt) })
	data, err := json.MarshalIndent(list, "", "  ")
	if err != nil {
		return err
	}
	if dir := filepath.Dir(s.path); dir != "." {
		if err := os.MkdirAll(dir, 0o755); err != nil {
			return err
		}
	}
	return os.WriteFile(s.path, data, 0o644)
}

func randomHex(size int) (string, error) {
	buf := make([]byte, size)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	return hex.EncodeToString(buf), nil
}

func hashPassword(salt, password string) string {
	sum := sha256.Sum256([]byte(salt + ":" + password))
	return hex.EncodeToString(sum[:])
}

type contextKey string

const emailKey contextKey = "email"

func contextWithEmail(r *http.Request, email string) context.Context {
	return context.WithValue(r.Context(), emailKey, email)
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func decodeJSON(w http.ResponseWriter, r *http.Request, target any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		writeError(w, http.StatusBadRequest, "Некорректный JSON в запросе")
		return false
	}
	return true
}

func (s *Session) create(email string) (string, error) {
	token, err := randomHex(24)
	if err != nil {
		return "", err
	}
	s.mu.Lock()
	s.tokens[token] = email
	s.mu.Unlock()
	return token, nil
}

func (s *Session) email(token string) (string, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	email, ok := s.tokens[token]
	return email, ok
}

func (s *Session) drop(token string) {
	s.mu.Lock()
	delete(s.tokens, token)
	s.mu.Unlock()
}

type App struct {
	store    *Store
	sessions *Session
}

func (app *App) auth(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		header := r.Header.Get("Authorization")
		token := strings.TrimPrefix(header, "Bearer ")
		if token == "" || token == header {
			writeError(w, http.StatusUnauthorized, "Требуется вход в личный кабинет")
			return
		}
		email, ok := app.sessions.email(token)
		if !ok {
			writeError(w, http.StatusUnauthorized, "Сессия истекла, войдите снова")
			return
		}
		r = r.WithContext(contextWithEmail(r, email))
		next(w, r)
	}
}

func (app *App) register(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !decodeJSON(w, r, &body) {
		return
	}
	name := strings.TrimSpace(body.Name)
	email := strings.ToLower(strings.TrimSpace(body.Email))
	if len([]rune(name)) < 2 {
		writeError(w, http.StatusBadRequest, "Имя должно быть не короче двух символов")
		return
	}
	if !strings.Contains(email, "@") || len(email) < 5 {
		writeError(w, http.StatusBadRequest, "Укажите корректный e-mail")
		return
	}
	if len(body.Password) < 6 {
		writeError(w, http.StatusBadRequest, "Пароль должен быть не короче шести символов")
		return
	}

	app.store.mu.Lock()
	defer app.store.mu.Unlock()
	if _, exists := app.store.users[email]; exists {
		writeError(w, http.StatusConflict, "Пользователь с такой почтой уже зарегистрирован")
		return
	}
	salt, err := randomHex(16)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось создать пользователя")
		return
	}
	user := User{Name: name, Email: email, Salt: salt, Hash: hashPassword(salt, body.Password), CreatedAt: time.Now()}
	app.store.users[email] = user
	if err := app.store.saveLocked(); err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось сохранить пользователя")
		return
	}
	token, err := app.sessions.create(email)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось создать сессию")
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{
		"token": token,
		"user":  map[string]string{"name": user.Name, "email": user.Email},
	})
}

func (app *App) login(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !decodeJSON(w, r, &body) {
		return
	}
	email := strings.ToLower(strings.TrimSpace(body.Email))

	app.store.mu.Lock()
	user, exists := app.store.users[email]
	app.store.mu.Unlock()
	if !exists || hashPassword(user.Salt, body.Password) != user.Hash {
		writeError(w, http.StatusUnauthorized, "Неверная почта или пароль")
		return
	}
	token, err := app.sessions.create(email)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось создать сессию")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"token": token,
		"user":  map[string]string{"name": user.Name, "email": user.Email},
	})
}

func (app *App) me(w http.ResponseWriter, r *http.Request) {
	email, _ := r.Context().Value(emailKey).(string)
	app.store.mu.Lock()
	user, exists := app.store.users[email]
	app.store.mu.Unlock()
	if !exists {
		writeError(w, http.StatusUnauthorized, "Пользователь не найден")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"user": map[string]string{"name": user.Name, "email": user.Email},
	})
}

func (app *App) logout(w http.ResponseWriter, r *http.Request) {
	token := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	app.sessions.drop(token)
	w.WriteHeader(http.StatusNoContent)
}

func (app *App) cartTotal(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Items        []struct {
			Price float64 `json:"price"`
			Qty   int     `json:"qty"`
		} `json:"items"`
		PromoPercent float64 `json:"promoPercent"`
		Method       string  `json:"method"`
	}
	if !decodeJSON(w, r, &body) {
		return
	}
	if len(body.Items) == 0 {
		writeError(w, http.StatusBadRequest, "Корзина пуста")
		return
	}
	if len(body.Items) > 100 {
		writeError(w, http.StatusBadRequest, "Слишком много позиций в корзине")
		return
	}

	subtotal := 0.0
	for _, item := range body.Items {
		if item.Qty <= 0 || item.Price < 0 {
			writeError(w, http.StatusBadRequest, "Некорректное количество или цена товара")
			return
		}
		subtotal += item.Price * float64(item.Qty)
	}

	discount := 0.0
	if body.PromoPercent > 0 && body.PromoPercent <= 50 {
		discount = subtotal * body.PromoPercent / 100
	}
	payable := subtotal - discount

	delivery := 0.0
	if body.Method == "courier" {
		if payable < 8000 {
			delivery = 490
		}
	} else if payable < 5000 {
		delivery = 390
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"subtotal": subtotal,
		"discount": discount,
		"delivery": delivery,
		"total":    payable + delivery,
	})
}

func (app *App) averageRating(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Ratings []float64 `json:"ratings"`
	}
	if !decodeJSON(w, r, &body) {
		return
	}
	if len(body.Ratings) == 0 {
		writeError(w, http.StatusBadRequest, "Нет оценок для расчёта")
		return
	}
	sum := 0.0
	for _, rating := range body.Ratings {
		if rating < 1 || rating > 5 {
			writeError(w, http.StatusBadRequest, "Оценка должна быть от 1 до 5")
			return
		}
		sum += rating
	}
	average := sum / float64(len(body.Ratings))
	writeJSON(w, http.StatusOK, map[string]any{
		"average": average,
		"count":   len(body.Ratings),
	})
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Max-Age", "86400")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	dataPath := os.Getenv("USERS_FILE")
	if dataPath == "" {
		dataPath = filepath.Join("data", "users.json")
	}

	app := &App{store: NewStore(dataPath), sessions: &Session{tokens: map[string]string{}}}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})
	mux.HandleFunc("POST /api/auth/register", app.register)
	mux.HandleFunc("POST /api/auth/login", app.login)
	mux.HandleFunc("POST /api/auth/logout", app.logout)
	mux.HandleFunc("GET /api/auth/me", app.auth(app.me))
	mux.HandleFunc("POST /api/cart/total", app.cartTotal)
	mux.HandleFunc("POST /api/reviews/average", app.averageRating)

	server := &http.Server{
		Addr:              ":" + port,
		Handler:           withCORS(mux),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
	}

	log.Printf("Гараж-Маркет API запущен на http://localhost:%s", port)
	if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Fatal(err)
	}
}
