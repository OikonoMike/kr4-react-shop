package main

import (
	"net/http"
	"strings"
	"time"
)

// Фича 1: личный кабинет — регистрация, вход, профиль и редактирование данных.

func (app *App) register(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Phone    string `json:"phone"`
		Password string `json:"password"`
	}
	if !decodeJSON(w, r, &body) {
		return
	}
	name := strings.TrimSpace(body.Name)
	email := strings.ToLower(strings.TrimSpace(body.Email))
	phone := strings.TrimSpace(body.Phone)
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
	user := User{
		Name:      name,
		Email:     email,
		Phone:     phone,
		Salt:      salt,
		Hash:      hashPassword(salt, body.Password),
		CreatedAt: time.Now(),
	}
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
		"user":  userPayload(user),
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
		"user":  userPayload(user),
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
	writeJSON(w, http.StatusOK, map[string]any{"user": userPayload(user)})
}

func (app *App) updateProfile(w http.ResponseWriter, r *http.Request) {
	email, _ := r.Context().Value(emailKey).(string)
	var body struct {
		Name  string `json:"name"`
		Email string `json:"email"`
		Phone string `json:"phone"`
	}
	if !decodeJSON(w, r, &body) {
		return
	}
	name := strings.TrimSpace(body.Name)
	newEmail := strings.ToLower(strings.TrimSpace(body.Email))
	phone := strings.TrimSpace(body.Phone)
	if len([]rune(name)) < 2 {
		writeError(w, http.StatusBadRequest, "Имя должно быть не короче двух символов")
		return
	}
	if !strings.Contains(newEmail, "@") || len(newEmail) < 5 {
		writeError(w, http.StatusBadRequest, "Укажите корректный e-mail")
		return
	}

	app.store.mu.Lock()
	user, exists := app.store.users[email]
	if !exists {
		app.store.mu.Unlock()
		writeError(w, http.StatusUnauthorized, "Пользователь не найден")
		return
	}
	if newEmail != email {
		if _, taken := app.store.users[newEmail]; taken {
			app.store.mu.Unlock()
			writeError(w, http.StatusConflict, "Эта почта уже занята")
			return
		}
		delete(app.store.users, email)
	}
	user.Name = name
	user.Email = newEmail
	user.Phone = phone
	app.store.users[newEmail] = user
	err := app.store.saveLocked()
	app.store.mu.Unlock()

	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось сохранить профиль")
		return
	}
	if newEmail != email {
		app.sessions.rename(email, newEmail)
	}
	writeJSON(w, http.StatusOK, map[string]any{"user": userPayload(user)})
}

func (app *App) logout(w http.ResponseWriter, r *http.Request) {
	token := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
	app.sessions.drop(token)
	w.WriteHeader(http.StatusNoContent)
}

func userPayload(user User) map[string]string {
	return map[string]string{"name": user.Name, "email": user.Email, "phone": user.Phone}
}
