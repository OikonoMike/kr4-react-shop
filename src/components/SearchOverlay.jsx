import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CATEGORIES, PRODUCTS } from '../data/catalog.js'
import { formatPrice } from '../lib/format.js'
import { IconClose, IconSearch } from './icons.jsx'
import { Art } from './ui.jsx'

const PAGES = [
  { label: 'Корзина', to: '/cart', hint: 'Оформление заказа' },
  { label: 'Сравнение товаров', to: '/compare', hint: 'Таблица характеристик' },
  { label: 'Пункт выдачи', to: '/pickup', hint: 'Москва, проспект Вернадского, 78' },
  { label: 'Личный кабинет', to: '/account', hint: 'Заказы и избранное' },
  { label: 'О нас', to: '/about', hint: 'О магазине и гарантии' },
  { label: 'Доставка и оплата', to: '/delivery', hint: 'Сроки, цена, способы оплаты' },
  { label: 'Контакты', to: '/contacts', hint: 'Телефон, почта, адрес' },
]

const HINTS = ['тормозные диски', 'масло 5W-30', 'аккумулятор', 'фильтр', 'свечи']

export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    setQuery('')
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40)
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (term.length < 2) return null
    const products = PRODUCTS.filter((product) => {
      const category = CATEGORIES.find((item) => item.id === product.category)
      return [product.name, product.brand, product.model, product.sku, category?.name]
        .join(' ')
        .toLowerCase()
        .includes(term)
    }).slice(0, 6)
    const categories = CATEGORIES.filter((category) => category.name.toLowerCase().includes(term)).slice(0, 3)
    const pages = PAGES.filter((page) => page.label.toLowerCase().includes(term)).slice(0, 3)
    return { products, categories, pages, total: products.length + categories.length + pages.length }
  }, [query])

  if (!open) return null

  const go = (to) => {
    onClose()
    navigate(to)
  }

  const submit = (event) => {
    event.preventDefault()
    if (!query.trim()) return
    go(`/catalog?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Поиск по сайту">
      <button type="button" className="search-overlay__scrim" aria-label="Закрыть поиск" onClick={onClose} />
      <div className="search-overlay__panel">
        <form className="search-overlay__form" onSubmit={submit} role="search">
          <IconSearch width="22" height="22" />
          <label className="visually-hidden" htmlFor="global-search">
            Поиск по товарам, категориям и страницам
          </label>
          <input
            id="global-search"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Например: тормозные диски Brembo или GM-BRK-1042"
            autoComplete="off"
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть поиск">
            <IconClose />
          </button>
        </form>

        <div className="search-overlay__body" aria-live="polite">
          {!results ? (
            <div className="search-hints">
              <p className="search-hints__title">Часто ищут</p>
              <div className="chip-row">
                {HINTS.map((hint) => (
                  <button key={hint} type="button" className="chip" onClick={() => setQuery(hint)}>
                    {hint}
                  </button>
                ))}
              </div>
              <p className="search-hints__note">
                Поиск работает по названию, бренду, артикулу и категории — по всему каталогу, а не только по открытой
                странице.
              </p>
            </div>
          ) : results.total === 0 ? (
            <p className="search-empty">
              По запросу «{query}» ничего не нашлось. Попробуйте артикул или название категории.
            </p>
          ) : (
            <>
              {results.products.length > 0 ? (
                <section className="search-group" aria-labelledby="search-products-title">
                  <h2 id="search-products-title">Товары</h2>
                  <ul>
                    {results.products.map((product) => (
                      <li key={product.id}>
                        <button type="button" className="search-result" onClick={() => go(`/product/${product.id}`)}>
                          <Art product={product} className="search-result__img" sizes="56px" />
                          <span className="search-result__text">
                            <strong>{product.name}</strong>
                            <small>
                              {product.brand} · {product.sku}
                            </small>
                          </span>
                          <span className="search-result__price">{formatPrice(product.price)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {results.categories.length > 0 ? (
                <section className="search-group" aria-labelledby="search-categories-title">
                  <h2 id="search-categories-title">Категории</h2>
                  <ul>
                    {results.categories.map((category) => (
                      <li key={category.id}>
                        <button
                          type="button"
                          className="search-result search-result--simple"
                          onClick={() => go(`/catalog?category=${category.id}`)}
                        >
                          <span className="search-result__text">
                            <strong>{category.name}</strong>
                            <small>{category.short}</small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {results.pages.length > 0 ? (
                <section className="search-group" aria-labelledby="search-pages-title">
                  <h2 id="search-pages-title">Страницы</h2>
                  <ul>
                    {results.pages.map((page) => (
                      <li key={page.to}>
                        <button
                          type="button"
                          className="search-result search-result--simple"
                          onClick={() => go(page.to)}
                        >
                          <span className="search-result__text">
                            <strong>{page.label}</strong>
                            <small>{page.hint}</small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </>
          )}
        </div>

        <div className="search-overlay__foot">
          <button type="button" className="btn btn--primary btn--sm" onClick={submit} disabled={!query.trim()}>
            Показать все результаты
          </button>
          <span className="search-overlay__esc">
            <kbd>Esc</kbd> — закрыть
          </span>
        </div>
      </div>
    </div>
  )
}
