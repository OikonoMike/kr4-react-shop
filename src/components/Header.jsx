import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { BRAND, CATEGORIES, PRODUCTS } from '../data/catalog.js'
import { useStore } from '../context/StoreContext.jsx'
import {
  IconCart,
  IconClose,
  IconCompare,
  IconHeart,
  IconMenu,
  IconMoon,
  IconSearch,
  IconSun,
  IconUser,
} from './icons.jsx'
import { formatPrice } from '../lib/format.js'

const SITE_PAGES = [
  {
    label: 'Доставка и оплата',
    to: '/delivery',
    hint: 'сроки и стоимость',
    keywords: ['доставка', 'оплата', 'самовывоз', 'курьер', 'сроки', 'бесплатно', 'цена'],
  },
  {
    label: 'Контакты',
    to: '/contacts',
    hint: 'телефон, почта, адрес',
    keywords: ['контакты', 'телефон', 'почта', 'email', 'адрес', 'вернадского', 'связаться', 'режим работы'],
  },
  {
    label: 'О нас',
    to: '/about',
    hint: 'о магазине',
    keywords: ['о нас', 'магазин', 'гарантия', 'возврат', 'реквизиты', 'почта', 'телефон', 'адрес', 'контакты'],
  },
  {
    label: 'Пункт выдачи',
    to: '/pickup',
    hint: 'Вернадского, 78',
    keywords: ['пункт выдачи', 'пвз', 'самовывоз', 'адрес', 'телефон', 'часы', 'вернадского', 'метро'],
  },
  {
    label: 'Сравнение',
    to: '/compare',
    hint: 'выбранные товары',
    keywords: ['сравнение', 'характеристики', 'товары'],
  },
  {
    label: 'Корзина',
    to: '/cart',
    hint: 'оформление заказа',
    keywords: ['корзина', 'заказ', 'промокод', 'оплата', 'доставка'],
  },
  {
    label: 'Личный кабинет',
    to: '/account',
    hint: 'профиль и заказы',
    keywords: ['личный кабинет', 'профиль', 'заказы', 'избранное', 'почта', 'телефон', 'пароль', 'вход', 'регистрация'],
  },
]

const MAIN_LINKS = [
  { to: '/', label: 'Главная', end: true },
  { to: '/catalog', label: 'Каталог' },
  { to: '/about', label: 'О нас' },
  { to: '/delivery', label: 'Доставка и оплата' },
  { to: '/contacts', label: 'Контакты' },
]

export default function Header() {
  const { cartCount, favorites, compare, theme, toggleTheme } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [query, setQuery] = useState('')
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const searchRef = useRef(null)
  const wrapRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (term.length < 2) return null
    const products = PRODUCTS.filter((product) => {
      const category = CATEGORIES.find((item) => item.id === product.category)
      return [product.name, product.brand, product.model, product.sku, category?.name]
        .join(' ')
        .toLowerCase()
        .includes(term)
    }).slice(0, 4)
    const categories = CATEGORIES.filter((category) => category.name.toLowerCase().includes(term)).slice(0, 3)
    const pages = SITE_PAGES.filter((page) =>
      [page.label, page.hint, ...(page.keywords || [])].join(' ').toLowerCase().includes(term),
    ).slice(0, 4)
    return { products, categories, pages, total: products.length + categories.length + pages.length }
  }, [query])

  useEffect(() => {
    setMenuOpen(false)
    setSuggestOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onSlash = (event) => {
      const element = document.activeElement
      const typing =
        element && (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.isContentEditable)
      if (event.key === '/' && !typing) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onSlash)
    return () => window.removeEventListener('keydown', onSlash)
  }, [])

  useEffect(() => {
    const onEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setSuggestOpen(false)
      }
    }
    const onDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setSuggestOpen(false)
    }
    window.addEventListener('keydown', onEscape)
    document.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onEscape)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const submitSearch = (event) => {
    event.preventDefault()
    const value = query.trim()
    setSuggestOpen(false)
    navigate(value ? `/catalog?q=${encodeURIComponent(value)}` : '/catalog')
    setQuery('')
    setMenuOpen(false)
  }

  const go = (to) => {
    setSuggestOpen(false)
    setQuery('')
    setMenuOpen(false)
    navigate(to)
  }

  const searchResults = () => {
    if (!suggestOpen || !results) return null
    if (results.total === 0) {
      return (
        <div className="search-suggest">
          <p className="search-suggest__empty">По запросу «{query}» ничего не нашлось</p>
        </div>
      )
    }
    return (
      <div className="search-suggest" onMouseDown={(event) => event.preventDefault()}>
        {results.products.length > 0 ? (
          <div className="search-suggest__group">
            <p>Товары</p>
            {results.products.map((product) => (
              <button key={product.id} type="button" className="search-suggest__item" onClick={() => go(`/product/${product.id}`)}>
                <span>
                  <strong>{product.name}</strong>
                  <small>{product.brand} · {formatPrice(product.price)}</small>
                </span>
              </button>
            ))}
          </div>
        ) : null}
        {results.categories.length > 0 ? (
          <div className="search-suggest__group">
            <p>Категории</p>
            {results.categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className="search-suggest__item"
                onClick={() => go(`/catalog?category=${category.id}`)}
              >
                <span>
                  <strong>{category.name}</strong>
                  <small>{category.short}</small>
                </span>
              </button>
            ))}
          </div>
        ) : null}
        {results.pages.length > 0 ? (
          <div className="search-suggest__group">
            <p>Страницы</p>
            {results.pages.map((page) => (
              <button key={page.to} type="button" className="search-suggest__item" onClick={() => go(page.to)}>
                <span>
                  <strong>{page.label}</strong>
                  <small>{page.hint}</small>
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <header className={`site-header${scrolled ? ' site-header--scrolled' : ''}`}>
      <div className="shell header-main">
        <Link className="logo" to="/">
          <span className="logo__mark" aria-hidden="true">
            <span>Г</span>
          </span>
          <span className="logo__text">
            <strong>ГАРАЖ</strong>
            <span>маркет</span>
          </span>
          <span className="visually-hidden">— на главную</span>
        </Link>

        <div className="header-search-wrap" ref={wrapRef}>
          <form className="header-search" role="search" onSubmit={submitSearch}>
            <IconSearch width="20" height="20" />
            <label className="visually-hidden" htmlFor="header-search-input">
              Поиск по сайту
            </label>
            <input
              id="header-search-input"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setSuggestOpen(true)
              }}
              onFocus={() => setSuggestOpen(true)}
              placeholder="Поиск по сайту"
              autoComplete="off"
              aria-controls="header-search-results"
              aria-expanded={suggestOpen && Boolean(results)}
            />
            <button type="submit" className="btn btn--primary btn--sm">
              Найти
            </button>
          </form>
          <div id="header-search-results">{searchResults()}</div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
          <Link className="icon-btn icon-btn--compare" to="/compare" aria-label={`Сравнение: ${compare.length}`}>
            <IconCompare />
            {compare.length > 0 ? <span className="icon-btn__badge">{compare.length}</span> : null}
          </Link>
          <Link className="icon-btn" to="/account?tab=favorites" aria-label={`Избранное: ${favorites.length}`}>
            <IconHeart />
            {favorites.length > 0 ? <span className="icon-btn__badge">{favorites.length}</span> : null}
          </Link>
          <Link className="icon-btn icon-btn--cart" to="/cart" aria-label={`Корзина: ${cartCount} товаров`}>
            <IconCart />
            {cartCount > 0 ? <span className="icon-btn__badge">{cartCount}</span> : null}
          </Link>
          <Link className="icon-btn" to="/account" aria-label="Личный кабинет">
            <IconUser />
          </Link>
          <button
            type="button"
            className="icon-btn icon-btn--burger"
            onClick={() => setMenuOpen(true)}
            aria-label="Открыть меню"
            aria-expanded={menuOpen}
          >
            <IconMenu />
          </button>
        </div>
      </div>

      <nav className="main-nav" aria-label="Основная навигация">
        <div className="shell main-nav__inner">
          <ul className="main-nav__list">
            {MAIN_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `main-nav__link${isActive ? ' is-active' : ''}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li className="bar-search">
              <button
                type="button"
                className="bar-nav__link bar-search__button"
                onClick={() => setMobileSearchOpen((value) => !value)}
                aria-expanded={mobileSearchOpen}
              >
                Поиск
              </button>
            </li>
          </ul>
        </div>
      </nav>

      {mobileSearchOpen ? (
        <div className="mobile-search-row">
          <form className="shell header-search header-search--bar" role="search" onSubmit={submitSearch}>
            <IconSearch width="18" height="18" />
            <label className="visually-hidden" htmlFor="bar-search-input">
              Поиск по сайту
            </label>
            <input
              id="bar-search-input"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setSuggestOpen(true)
              }}
              placeholder="Поиск по сайту"
              autoComplete="off"
            />
            <button type="submit" className="btn btn--primary btn--sm">
              Найти
            </button>
          </form>
        </div>
      ) : null}

      <div className={`mobile-menu${menuOpen ? ' is-open' : ''}`} hidden={!menuOpen}>
        <div className="mobile-menu__head">
          <span className="logo__text">
            <strong>ГАРАЖ</strong>
            <span>маркет</span>
          </span>
          <button type="button" className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Закрыть меню">
            <IconClose />
          </button>
        </div>
        <p className="mobile-menu__subtitle">Поиск</p>
        <form className="header-search header-search--mobile" role="search" onSubmit={submitSearch}>
          <IconSearch width="18" height="18" />
          <label className="visually-hidden" htmlFor="mobile-search-input">
            Поиск по сайту
          </label>
          <input
            id="mobile-search-input"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSuggestOpen(true)
            }}
            placeholder="Поиск по сайту"
            autoComplete="off"
          />
          <button type="submit" className="btn btn--primary btn--sm">
            Найти
          </button>
        </form>
        <nav aria-label="Мобильное меню">
          <ul className="mobile-menu__list">
            {MAIN_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mobile-menu__foot">
          <Link className="btn btn--ghost btn--block" to="/account">
            Личный кабинет{favorites.length > 0 ? ' · ' + favorites.length : ''}
          </Link>
          <Link className="btn btn--ghost btn--block" to="/compare">
            Сравнение
          </Link>
          <Link className="btn btn--primary btn--block" to="/cart">
            Корзина{cartCount > 0 ? ' · ' + cartCount : ''}
          </Link>
          <a className="btn btn--ghost btn--block" href={BRAND.phoneHref}>
            {BRAND.phone}
          </a>
          <button type="button" className="btn btn--ghost btn--block" onClick={toggleTheme}>
            {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          </button>
        </div>
      </div>
      {menuOpen ? <button type="button" className="scrim" aria-label="Закрыть меню" onClick={() => setMenuOpen(false)} /> : null}
    </header>
  )
}
