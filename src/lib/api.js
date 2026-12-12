const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080'

async function request(path, { method = 'GET', body, token, timeout = 3000 } = {}) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
    const text = await response.text()
    const data = text ? JSON.parse(text) : null
    if (!response.ok) {
      throw new Error(data?.error || `Ошибка сервера: ${response.status}`)
    }
    return data
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Сервер не отвечает. Попробуйте через минуту.')
    }
    throw new Error('Не удалось связаться с сервисом входа. Проверьте подключение и повторите попытку.')
  } finally {
    window.clearTimeout(timer)
  }
}

export const api = {
  base: BASE,
  health: () => request('/api/health'),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/api/auth/me', { token }),
  updateProfile: (token, payload) => request('/api/auth/profile', { method: 'PUT', token, body: payload }),
  logout: (token) => request('/api/auth/logout', { method: 'POST', token }),
  cartTotal: (payload) => request('/api/cart/total', { method: 'POST', body: payload }),
  averageRating: (ratings) => request('/api/reviews/average', { method: 'POST', body: { ratings } }),
}
