import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { PRODUCT_BY_ID } from '../data/catalog.js'

const StoreContext = createContext(null)

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch (error) {
    return fallback
  }
}

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = readJSON(key, initialValue)
    return saved ?? initialValue
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      /* приватный режим браузера может запрещать запись */
    }
  }, [key, value])

  return [value, setValue]
}

const MAX_COMPARE = 4

export function StoreProvider({ children }) {
  const [cart, setCart] = usePersistentState('gm:cart', [])
  const [favorites, setFavorites] = usePersistentState('gm:favorites', [])
  const [compare, setCompare] = usePersistentState('gm:compare', [])
  const [orders, setOrders] = usePersistentState('gm:orders', [])
  const [userReviews, setUserReviews] = usePersistentState('gm:reviews', [])
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const [toasts, setToasts] = useState([])
  const counter = useRef(0)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('gm:theme', theme)
    } catch (error) {
      /* ignore */
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0b0c' : '#f7f4ee')
  }, [theme])

  const notify = useCallback((message, tone = 'success') => {
    counter.current += 1
    const id = counter.current
    setToasts((prev) => [...prev, { id, message, tone }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, 3600)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const addToCart = useCallback(
    (id, qty = 1) => {
      const product = PRODUCT_BY_ID[id]
      if (!product) return
      setCart((prev) => {
        const existing = prev.find((line) => line.id === id)
        if (existing) {
          const nextQty = Math.min(existing.qty + qty, product.stock)
          return prev.map((line) => (line.id === id ? { ...line, qty: nextQty } : line))
        }
        return [...prev, { id, qty: Math.min(qty, product.stock) }]
      })
      notify(`«${product.name}» в корзине`)
    },
    [notify, setCart],
  )

  const setQty = useCallback(
    (id, qty) => {
      const product = PRODUCT_BY_ID[id]
      const safe = Math.max(1, Math.min(qty, product ? product.stock : qty))
      setCart((prev) => prev.map((line) => (line.id === id ? { ...line, qty: safe } : line)))
    },
    [setCart],
  )

  const removeFromCart = useCallback(
    (id) => {
      setCart((prev) => prev.filter((line) => line.id !== id))
    },
    [setCart],
  )

  const clearCart = useCallback(() => setCart([]), [setCart])

  const toggleFavorite = useCallback(
    (id) => {
      const product = PRODUCT_BY_ID[id]
      const exists = favorites.includes(id)
      setFavorites(exists ? favorites.filter((item) => item !== id) : [...favorites, id])
      notify(exists ? 'Убрали из избранного' : `«${product.name}» в избранном`, exists ? 'info' : 'success')
    },
    [favorites, notify, setFavorites],
  )

  const toggleCompare = useCallback(
    (id) => {
      const product = PRODUCT_BY_ID[id]
      if (compare.includes(id)) {
        setCompare(compare.filter((item) => item !== id))
        notify('Убрали из сравнения', 'info')
        return
      }
      if (compare.length >= MAX_COMPARE) {
        notify(`Сравнивать можно не больше ${MAX_COMPARE} товаров`, 'warning')
        return
      }
      setCompare([...compare, id])
      notify(`«${product.name}» в сравнении`)
    },
    [compare, notify, setCompare],
  )

  const clearCompare = useCallback(() => setCompare([]), [setCompare])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const addReview = useCallback(
    (review) => {
      const entry = {
        ...review,
        id: `user-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        isUser: true,
      }
      setUserReviews((prev) => [entry, ...prev])
      notify('Спасибо! Отзыв опубликован')
    },
    [notify, setUserReviews],
  )

  const placeOrder = useCallback(
    (payload) => {
      const number = `GM-${String(Date.now()).slice(-6)}`
      const order = {
        id: number,
        date: new Date().toISOString(),
        status: 'new',
        ...payload,
      }
      setOrders((prev) => [order, ...prev])
      return order
    },
    [setOrders],
  )

  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.qty, 0), [cart])

  const cartTotal = useMemo(
    () =>
      cart.reduce((sum, line) => {
        const product = PRODUCT_BY_ID[line.id]
        return product ? sum + product.price * line.qty : sum
      }, 0),
    [cart],
  )

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartTotal,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      favorites,
      toggleFavorite,
      compare,
      toggleCompare,
      clearCompare,
      maxCompare: MAX_COMPARE,
      orders,
      placeOrder,
      userReviews,
      addReview,
      theme,
      toggleTheme,
      toasts,
      notify,
      dismissToast,
    }),
    [
      cart,
      cartCount,
      cartTotal,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      favorites,
      toggleFavorite,
      compare,
      toggleCompare,
      clearCompare,
      orders,
      placeOrder,
      userReviews,
      addReview,
      theme,
      toggleTheme,
      toasts,
      notify,
      dismissToast,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore должен использоваться внутри StoreProvider')
  return context
}
