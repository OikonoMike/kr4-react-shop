import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { BRAND } from '../data/catalog.js'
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

const MAIN_LINKS = [
  { to: '/', label: 'Главная', end: true },
  { to: '/catalog', label: 'Каталог' },
  { to: '/about', label: 'О нас' },
  { to: '/delivery', label: 'Доставка и оплата' },
  { to: '/contacts', label: 'Контакты' },
]

export default function Header({ onSearchOpen }) {
  const { cartCount, favorites, compare, theme, toggleTheme } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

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

        <button type="button" className="search-trigger" onClick={onSearchOpen} aria-label="Поиск по сайту">
          <IconSearch width="20" height="20" />
        </button>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
          <Link className="icon-btn" to="/compare" aria-label={`Сравнение: ${compare.length}`}>
            <IconCompare />
            {compare.length > 0 ? <span className="icon-btn__badge">{compare.length}</span> : null}
          </Link>
          <Link className="icon-btn" to="/account?tab=favorites" aria-label={`Избранное: ${favorites.length}`}>
            <IconHeart />
            {favorites.length > 0 ? <span className="icon-btn__badge">{favorites.length}</span> : null}
          </Link>
          <Link className="icon-btn" to="/cart" aria-label={`Корзина: ${cartCount} товаров`}>
            <IconCart />
            {cartCount > 0 ? <span className="icon-btn__badge">{cartCount}</span> : null}
          </Link>
          <Link className="header-login" to="/account" aria-label="Личный кабинет">
            <IconUser width="20" height="20" />
            <span>Войти</span>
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
                  className={({ isActive }) => `main-nav__link${isActive && !link.to.includes('#') ? ' is-active' : ''}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>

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
