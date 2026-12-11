const KEY = 'gm:auth'

export function readSession() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    return data && data.token ? data : null
  } catch (error) {
    return null
  }
}

export function saveSession(session) {
  try {
    localStorage.setItem(KEY, JSON.stringify(session))
  } catch (error) {
    /* приватный режим браузера */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY)
  } catch (error) {
    /* ignore */
  }
}
