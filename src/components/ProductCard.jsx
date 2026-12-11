import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { REVIEWS } from '../data/catalog.js'
import { shortDescription, stockStatus } from '../lib/format.js'
import { IconCart, IconCheck, IconCompare, IconHeart } from './icons.jsx'
import { Art, Price, Stars, Tag } from './ui.jsx'

export default function ProductCard({ product }) {
  const { addToCart, cart, toggleFavorite, favorites, toggleCompare, compare, userReviews } = useStore()
  const reviewCount =
    REVIEWS.filter((review) => review.productId === product.id).length +
    userReviews.filter((review) => review.productId === product.id).length
  const inCart = cart.find((line) => line.id === product.id)
  const isFavorite = favorites.includes(product.id)
  const isCompared = compare.includes(product.id)
  const status = stockStatus(product.stock)

  return (
    <article className="p-card">
      <div className="p-card__media">
        <Art product={product} className="p-card__img" sizes="(max-width: 640px) 88vw, (max-width: 1100px) 44vw, 300px" />
        <div className="p-card__tags">
          <Tag tag={product.tag} />
        </div>
        <button
          type="button"
          className={`p-card__fav${isFavorite ? ' is-active' : ''}`}
          onClick={() => toggleFavorite(product.id)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Убрать «${product.name}» из избранного` : `Добавить «${product.name}» в избранное`}
        >
          <IconHeart width="19" height="19" />
        </button>
      </div>

      <div className="p-card__body">
        <p className="p-card__brand">
          {product.brand} <span aria-hidden="true">·</span> {product.sku}
        </p>
        <h3 className="p-card__title">
          <Link to={`/product/${product.id}`} className="p-card__link">
            {product.name}
          </Link>
        </h3>
        <Stars value={product.rating} count={reviewCount} label={`Рейтинг ${product.name}: ${product.rating} из 5`} />
        <p className="p-card__short">{shortDescription(product.short, 82)}</p>
        <p className={`p-card__stock p-card__stock--${status.key}`}>
          <span aria-hidden="true">●</span> {status.label}
        </p>

        <div className="p-card__foot">
          <Price price={product.price} oldPrice={product.oldPrice} />
          <div className="p-card__actions">
            <button
              type="button"
              className={`btn btn--primary btn--sm${inCart ? ' is-added' : ''}`}
              onClick={() => addToCart(product.id)}
              aria-label={`Добавить «${product.name}» в корзину`}
            >
              {inCart ? <IconCheck width="18" height="18" /> : <IconCart width="18" height="18" />}
              {inCart ? 'В корзине' : 'В корзину'}
            </button>
            <button
              type="button"
              className={`btn-icon${isCompared ? ' is-active' : ''}`}
              onClick={() => toggleCompare(product.id)}
              aria-pressed={isCompared}
              aria-label={isCompared ? 'Убрать из сравнения' : `Добавить «${product.name}» к сравнению`}
              title="Сравнить"
            >
              <IconCompare width="19" height="19" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
