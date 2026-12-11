package main

import "net/http"

// Фича 2: расчёт стоимости корзины на сервере.

func (app *App) cartTotal(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Items []struct {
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

	// Самовывоз бесплатный всегда; курьер — бесплатно от 8 000 ₽, иначе 490 ₽.
	delivery := 0.0
	if body.Method == "courier" && payable < 8000 {
		delivery = 490
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"subtotal": subtotal,
		"discount": discount,
		"delivery": delivery,
		"total":    payable + delivery,
	})
}
