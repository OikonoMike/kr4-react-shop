package main

import "net/http"

// Фича 3: средний рейтинг отзывов для главной страницы.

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
