import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { BRAND, CATEGORIES } from '../data/catalog.js'
import { useStore } from '../context/StoreContext.jsx'
import {
  IconCart,
  IconClose,
  IconCompare,
  IconHeart,
  IconMenu,
  IconMoon,
  IconPhone,
  IconSearch,
  IconSun,
  IconUser,
} from './icons.jsx'
import { artUrl } from './ui.jsx'

const MAIN_LINKS = [
  { to: '/catalog', label: 'Каталог' },
  { to: '/catalog?promo=1', label: 'Акции' },
  { to: '/pickup', label: 'Пункт выдачи' },
  { to: '/about', label: 'О магазине' },
]

export default function Header({ onSearchOpen }) {
  const { cartCount, favorites, compare, theme, toggleTheme } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    setCatalogOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setCatalogOpen(false)
        setMenuOpen(false)
      }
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
      <div className="topbar">
        <div className="shell topbar__inner">
          <div className="topbar__group">
            <span className="topbar__item topbar__item--city">
              <span aria-hidden="true">●</span> {BRAND.city}
            </span>
            <Link className="topbar__link" to="/pickup">
              {BRAND.city}: пункт выдачи на Вернадского
            </Link>
            <span className="topbar__item topbar__item--muted">Бесплатная доставка от 5 000 ₽</span>
          </div>
          <div className="topbar__group">
            <span className="topbar__item topbar__item--muted">{BRAND.hours}</span>
            <a className="topbar__link topbar__link--phone" href={BRAND.phoneHref}>
              <IconPhone width="16" height="16" /> {BRAND.phone}
            </a>
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
              title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            >
              {theme === 'dark' ? <IconSun width="18" height="18" /> : <IconMoon width="18" height="18" />}
            </button>
          </div>
        </div>
      </div>

      <div className="shell header-main">
        <Link className="logo" to="/" aria-label={`ГАРАЖ маркет — на главную`}>
          <span className="logo__mark" aria-hidden="true">
            <span>Г</span>
          </span>
          <span className="logo__text">
            <strong>ГАРАЖ</strong>
            <span>маркет</span>
          </span>
        </Link>

        <div className="catalog-wrap">
          <button
            type="button"
            className={`catalog-btn${catalogOpen ? ' is-open' : ''}`}
            aria-expanded={catalogOpen}
            aria-controls="catalog-drawer"
            onClick={() => setCatalogOpen((prev) => !prev)}
          >
            <span className="catalog-btn__burger" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            Каталог
          </button>

          <div className={`catalog-drawer${catalogOpen ? ' is-open' : ''}`} id="catalog-drawer" hidden={!catalogOpen}>
            <div className="catalog-drawer__inner">
              <p className="catalog-drawer__title">Категории запчастей</p>
              <ul className="catalog-drawer__grid">
                {CATEGORIES.map((category) => (
                  <li key={category.id}>
                    <Link to={`/catalog?category=${category.id}`} className="drawer-item">
                      <img src={artUrl(category.art)} alt="" width="56" height="56" loading="lazy" />
                      <span>
                        <strong>{category.name}</strong>
                        <small>{category.short}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="catalog-drawer__footer">
                <Link to="/catalog" className="btn btn--gold btn--sm">
                  Весь каталог
                </Link>
                <Link to="/compare" className="link-arrow">
                  Перейти к сравнению
                </Link>
              </div>
            </div>
          </div>
        </div>

        <button type="button" className="search-trigger" onClick={onSearchOpen} aria-label="Поиск по сайту">
          <IconSearch width="20" height="20" />
          <span className="search-trigger__text">Запчасть, бренд или артикул</span>
          <kbd aria-hidden="true">/</kbd>
        </button>

        <div className="header-actions">
          <Link className="icon-btn" to="/account?tab=favorites" aria-label={`Избранное: ${favorites.length}`}>
            <IconHeart />
            {favorites.length > 0 ? <span className="icon-btn__badge">{favorites.length}</span> : null}
          </Link>
          <Link className="icon-btn" to="/compare" aria-label={`Сравнение: ${compare.length} товара`}>
            <IconCompare />
            {compare.length > 0 ? <span className="icon-btn__badge">{compare.length}</span> : null}
          </Link>
          <Link className="icon-btn icon-btn--hide-sm" to="/account" aria-label="Личный кабинет">
            <IconUser />
          </Link>
          <Link className="icon-btn icon-btn--cart" to="/cart" aria-label={`Корзина: ${cartCount} товаров`}>
            <IconCart />
            {cartCount > 0 ? <span className="icon-btn__badge">{cartCount}</span> : null}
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

      <nav className="bar-nav" aria-label="Основная навигация">
        <div className="shell bar-nav__inner">
          <ul className="bar-nav__list">
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link to={`/catalog?category=${category.id}`} className="bar-nav__link">
                  {category.name}
                </Link>
              </li>
            ))}
            {MAIN_LINKS.slice(1).map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={`bar-nav__link${link.to === '/catalog?promo=1' ? ' bar-nav__link--accent' : ''}`}>
                  {link.label}
                </Link>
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
          <p className="mobile-menu__subtitle">Категории</p>
          <ul className="mobile-menu__list mobile-menu__list--sub">
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link to={`/catalog?category=${category.id}`}>{category.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mobile-menu__foot">
          <Link className="btn btn--ghost btn--block" to="/account">
            Личный кабинет{favorites.length > 0 ? ' · ' + favorites.length : ''}
          </Link>
          <Link className="btn btn--ghost btn--block" to="/compare">
            Сравнение{compare.length > 0 ? ' · ' + compare.length : ''}
          </Link>
          <Link className="btn btn--primary btn--block" to="/cart">
            Корзина{cartCount > 0 ? ' · ' + cartCount : ''}
          </Link>
          <a className="btn btn--ghost btn--block" href={BRAND.phoneHref}>
            {BRAND.phone}
          </a>
        </div>
      </div>
      {menuOpen ? (
        <button type="button" className="scrim" aria-label="Закрыть меню" onClick={() => setMenuOpen(false)} />
      ) : null}
    </header>
  )
}
