package main

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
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
	Phone     string    `json:"phone"`
	Salt      string    `json:"salt"`
	Hash      string    `json:"hash"`
	CreatedAt time.Time `json:"createdAt"`
}

type Store struct {
	mu    sync.Mutex
	users map[string]User
	path  string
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

type Session struct {
	mu     sync.Mutex
	tokens map[string]string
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

func (s *Session) rename(oldEmail, newEmail string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	for token, email := range s.tokens {
		if email == oldEmail {
			s.tokens[token] = newEmail
		}
	}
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
