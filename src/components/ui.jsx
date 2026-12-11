import { Link } from 'react-router-dom'
import { CATEGORY_BY_ID } from '../data/catalog.js'
import { discountPercent, formatPrice, stockStatus } from '../lib/format.js'

const BASE = import.meta.env.BASE_URL

export function artUrl(art) {
  return `${BASE}images/parts/${art}.svg`
}

export function productAlt(product) {
  const category = CATEGORY_BY_ID[product.category]
  const specs = product.specs.map((spec) => `${spec.label}: ${spec.value}`).join('; ')
  const status = stockStatus(product.stock)
  return (
    `Подробное изображение автозапчасти «${product.name}» бренда ${product.brand}, модель ${product.model}, ` +
    `артикул ${product.sku}, категория «${category ? category.name : 'автозапчасти'}», страна производства ${product.country}. ` +
    `Характеристики детали: ${specs}. Совместимость: ${product.compat}. ` +
    `Гарантия: ${product.warranty}, цена ${formatPrice(product.price)}, наличие: ${status.label} (${status.note}). ` +
    `Иллюстрация выполнена на тёмном фоне с золотой рамкой и схематичным рисунком самой детали.`
  )
}

export function Art({ product, className = '', loading = 'lazy', sizes }) {
  return (
    <img
      className={className}
      src={artUrl(product.art)}
      alt={productAlt(product)}
      width="800"
      height="800"
      loading={loading}
      decoding="async"
      sizes={sizes}
    />
  )
}

export function Price({ price, oldPrice, size = 'normal' }) {
  const percent = discountPercent(price, oldPrice)
  return (
    <p className={`price price--${size}`}>
      <span className="price__value">{formatPrice(price)}</span>
      {oldPrice && oldPrice > price ? (
        <>
          <s className="price__old">{formatPrice(oldPrice)}</s>
          <span className="price__save">−{percent}%</span>
        </>
      ) : null}
    </p>
  )
}

export function Stars({ value, count, label }) {
  const rounded = Math.round(value)
  return (
    <span className="stars" aria-label={label || `Рейтинг ${value} из 5`}>
      <span className="stars__icons" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index} className={index < rounded ? 'star star--on' : 'star'}>
            ★
          </span>
        ))}
      </span>
      <span className="stars__value">{value.toFixed(1)}</span>
      {typeof count === 'number' ? <span className="stars__count">{count} отз.</span> : null}
    </span>
  )
}

export function Tag({ tag }) {
  if (!tag) return null
  const map = {
    Хит: 'tag--gold',
    Новинка: 'tag--green',
    Скидка: 'tag--red',
    'Выбор редакции': 'tag--silver',
  }
  return <span className={`tag ${map[tag] || 'tag--gold'}`}>{tag}</span>
}

export function Breadcrumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Хлебные крошки">
      <ol>
        <li>
          <Link to="/">Главная</Link>
        </li>
        {items.map((item, index) => (
          <li key={item.label}>
            {item.to && index < items.length - 1 ? (
              <Link to={item.to}>{item.label}</Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
