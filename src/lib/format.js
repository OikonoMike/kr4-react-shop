export const priceFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

export function formatPrice(value) {
  return priceFormatter.format(value)
}

export function discountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0
  return Math.round(((oldPrice - price) / oldPrice) * 100)
}

export function plural(count, one, few, many) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few
  return many
}

export function stockStatus(stock) {
  if (stock === 0) return { key: 'out', label: 'Нет в наличии', note: 'Сообщим, когда появится' }
  if (stock <= 10) return { key: 'low', label: 'Мало', note: `Осталось ${stock} шт.` }
  return { key: 'in', label: 'В наличии', note: `${stock} шт. на складе` }
}

export function shortDescription(text, limit = 96) {
  if (text.length <= limit) return text
  const cut = text.slice(0, limit)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > 40 ? lastSpace : limit).trim()}…`
}

export function deliveryCost(total, method = 'pickup') {
  if (method === 'pickup') return 0
  return total >= 8000 ? 0 : 490
}

export function orderStatusLabel(status) {
  const map = {
    new: 'Собирается',
    ready: 'Готов к выдаче',
    done: 'Выдан',
  }
  return map[status] || 'В обработке'
}

export function formatDate(iso) {
  const date = new Date(iso)
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function ratingWord(rating) {
  if (rating >= 4.8) return 'Превосходно'
  if (rating >= 4.5) return 'Отлично'
  if (rating >= 4) return 'Хорошо'
  return 'Нормально'
}
