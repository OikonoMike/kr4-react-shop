import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CATEGORY_BY_ID, PRODUCTS, REVIEWS } from '../data/catalog.js'
import { useStore } from '../context/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ReviewWizard from '../components/ReviewWizard.jsx'
import { Art, Breadcrumbs, Price, Stars, Tag } from '../components/ui.jsx'
import { IconCart, IconCheck, IconCompare, IconHeart, IconShield, IconTruck, IconWrench } from '../components/icons.jsx'
import { formatPrice, ratingWord, stockStatus } from '../lib/format.js'

const TABS = [
  { id: 'specs', label: 'Характеристики' },
  { id: 'compat', label: 'Совместимость' },
  { id: 'reviews', label: 'Отзывы' },
  { id: 'delivery', label: 'Доставка и ПВЗ' },
]

export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = PRODUCTS.find((item) => String(item.id) === id)
  const { addToCart, toggleFavorite, favorites, toggleCompare, compare, userReviews, removeReview } = useStore()
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('specs')
  const [wizardOpen, setWizardOpen] = useState(false)
  const [shareNotice, setShareNotice] = useState('')

  const reviews = useMemo(
    () => (product ? [...userReviews, ...REVIEWS].filter((review) => review.productId === product.id) : []),
    [product, userReviews],
  )

  if (!product) {
    return (
      <div className="page">
        <div className="shell empty">
          <h1>Товар не найден</h1>
          <p>Возможно, ссылка устарела. Вернитесь в каталог и выберите деталь заново.</p>
          <Link to="/catalog" className="btn btn--primary">
            В каталог
          </Link>
        </div>
      </div>
    )
  }

  const category = CATEGORY_BY_ID[product.category]
  const status = stockStatus(product.stock)
  const isFavorite = favorites.includes(product.id)
  const isCompared = compare.includes(product.id)
  const related = PRODUCTS.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3)

  const buyNow = () => {
    addToCart(product.id, qty)
    navigate('/cart')
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShareNotice('Ссылка скопирована')
    } catch (error) {
      setShareNotice('Не удалось скопировать ссылку')
    }
  }

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs
          items={[{ label: 'Каталог', to: '/catalog' }, { label: category?.name || 'Запчасти', to: `/catalog?category=${product.category}` }, { label: product.name }]}
        />

        <article className="product">
          <div className="product__media">
            <div className="product__art">
              <Art product={product} className="product__img" loading="eager" sizes="(max-width: 900px) 92vw, 520px" />
              <Tag tag={product.tag} />
            </div>
            <div className="product__thumbs" aria-hidden="true">
              <span className="product__thumb is-active">Общий вид</span>
              <span className="product__thumb">Артикул {product.sku}</span>
              <span className="product__thumb">Гарантия {product.warranty}</span>
            </div>
            <div className="product__share">
              <button type="button" className="link-arrow" onClick={share}>
                Скопировать ссылку на товар
              </button>
              {shareNotice ? (
                <span className="field__success" role="status">
                  {shareNotice}
                </span>
              ) : null}
            </div>
          </div>

          <div className="product__info">
            <p className="product__brand">
              {product.brand} · модель {product.model}
            </p>
            <h1 className="product__title">{product.name}</h1>
            <div className="product__meta">
              <Stars value={product.rating} count={reviews.length} label={`Рейтинг товара ${product.rating} из 5`} />
              <span className="product__meta-sep" aria-hidden="true">
                ·
              </span>
              <span>Артикул: {product.sku}</span>
              <span className="product__meta-sep" aria-hidden="true">
                ·
              </span>
              <span>{ratingWord(product.rating)}</span>
            </div>

            <p className="product__short">{product.short}</p>

            <div className="product__buy">
              <div className="product__price">
                <Price price={product.price} oldPrice={product.oldPrice} size="large" />
                <p className={`stock stock--${status.key}`}>
                  <span aria-hidden="true">●</span> {status.label} · {status.note}
                </p>
              </div>

              <div className="product__controls">
                <div className="qty" role="group" aria-label="Количество">
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    disabled={qty <= 1}
                    aria-label="Уменьшить количество"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={product.stock}
                    value={qty}
                    onChange={(event) => setQty(Math.max(1, Math.min(product.stock, Number(event.target.value) || 1)))}
                    aria-label="Количество товара"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.min(product.stock, prev + 1))}
                    disabled={qty >= product.stock}
                    aria-label="Увеличить количество"
                  >
                    +
                  </button>
                </div>
                <button type="button" className="btn btn--primary btn--lg" onClick={() => addToCart(product.id, qty)}>
                  <IconCart width="20" height="20" /> В корзину
                </button>
                <button type="button" className="btn btn--gold btn--lg" onClick={buyNow}>
                  Купить сразу
                </button>
              </div>

              <div className="product__secondary">
                <button
                  type="button"
                  className={`btn btn--ghost btn--sm${isFavorite ? ' is-active' : ''}`}
                  onClick={() => toggleFavorite(product.id)}
                  aria-pressed={isFavorite}
                >
                  <IconHeart width="18" height="18" /> {isFavorite ? 'В избранном' : 'В избранное'}
                </button>
                <button
                  type="button"
                  className={`btn btn--ghost btn--sm${isCompared ? ' is-active' : ''}`}
                  onClick={() => toggleCompare(product.id)}
                  aria-pressed={isCompared}
                >
                  <IconCompare width="18" height="18" /> {isCompared ? 'В сравнении' : 'Сравнить'}
                </button>
              </div>
            </div>

            <ul className="product__perks">
              <li>
                <IconShield width="20" height="20" />
                <span>
                  <strong>Гарантия {product.warranty}</strong>
                  <small>Официальная, от производителя</small>
                </span>
              </li>
              <li>
                <IconTruck width="20" height="20" />
                <span>
                  <strong>Доставка от 1 дня</strong>
                  <small>Самовывоз бесплатно</small>
                </span>
              </li>
              <li>
                <IconWrench width="20" height="20" />
                <span>
                  <strong>Проверка при выдаче</strong>
                  <small>Можно осмотреть до оплаты</small>
                </span>
              </li>
            </ul>
          </div>
        </article>

        <section className="product-tabs" aria-label="Подробности о товаре">
          <div className="tabs" role="tablist" aria-label="Разделы товара">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls={`panel-${item.id}`}
                tabIndex={tab === item.id ? 0 : -1}
                className={`tabs__tab${tab === item.id ? ' is-active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
                {item.id === 'reviews' ? ` · ${reviews.length}` : ''}
              </button>
            ))}
          </div>

          <div className="tabs__panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0}>
            {tab === 'specs' ? (
              <div className="table-wrap">
                <table className="spec-table">
                  <caption>Технические характеристики: {product.name}</caption>
                  <tbody>
                    <tr>
                      <th scope="row">Бренд</th>
                      <td>{product.brand}</td>
                    </tr>
                    <tr>
                      <th scope="row">Модель</th>
                      <td>{product.model}</td>
                    </tr>
                    <tr>
                      <th scope="row">Артикул</th>
                      <td>{product.sku}</td>
                    </tr>
                    <tr>
                      <th scope="row">Страна производства</th>
                      <td>{product.country}</td>
                    </tr>
                    {product.specs.map((spec) => (
                      <tr key={spec.label}>
                        <th scope="row">{spec.label}</th>
                        <td>{spec.value}</td>
                      </tr>
                    ))}
                    <tr>
                      <th scope="row">Гарантия</th>
                      <td>{product.warranty}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : null}

            {tab === 'compat' ? (
              <div className="rich">
                <h2>Совместимость</h2>
                <p>{product.compat}</p>
                <p className="muted">
                  Перед покупкой сверьте год выпуска и модификацию двигателя: у одной модели бывают разные тормозные
                  системы и посадочные размеры.
                </p>
                <Link to="/pickup" className="link-arrow">
                  Забрать в пункте выдачи
                </Link>
              </div>
            ) : null}

            {tab === 'reviews' ? (
              <div className="reviews">
                <div className="reviews__head">
                  <div>
                    <h2>Отзывы покупателей</h2>
                    <p className="muted">
                      Средняя оценка {product.rating} из 5 · отзывов: {reviews.length}
                    </p>
                  </div>
                  <button type="button" className="btn btn--gold" onClick={() => setWizardOpen(true)}>
                    Оставить отзыв
                  </button>
                </div>

                {reviews.length === 0 ? (
                  <p className="muted">Пока нет отзывов на этот товар — станьте первым.</p>
                ) : (
                  <ul className="review-list">
                    {reviews.map((review) => (
                      <li key={review.id} className="review-item">
                        <div className="review-item__head">
                          <strong>{review.author}</strong>
                          {review.isUser ? <span className="tag tag--green">ваш отзыв</span> : null}
                          <Stars value={review.rating} label={`Оценка ${review.rating} из 5`} />
                          <time dateTime={review.date}>{new Date(review.date).toLocaleDateString('ru-RU')}</time>
                          {review.isUser ? (
                            <button
                              type="button"
                              className="btn btn--ghost btn--sm review-item__delete"
                              onClick={() => removeReview(review.id)}
                            >
                              Удалить
                            </button>
                          ) : null}
                        </div>
                        {review.text ? <p>{review.text}</p> : null}
                        {review.pros || review.cons ? (
                          <p className="review-item__tags">
                            {review.pros ? (
                              <span className="review-tag review-tag--plus">+ {review.pros}</span>
                            ) : null}
                            {review.cons ? <span className="review-tag review-tag--minus">− {review.cons}</span> : null}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}

            {tab === 'delivery' ? (
              <div className="rich">
                <h2>Доставка и выдача</h2>
                <p>
                  Заказ собирается на складе в Москве в день оплаты. Курьер привезёт на следующий день, в пункт выдачи —
                  от одного дня, самовывоз бесплатный.
                </p>
                <ul className="check-list">
                  <li>
                    <IconCheck width="18" height="18" /> Хранение в ПВЗ — 7 дней
                  </li>
                  <li>
                    <IconCheck width="18" height="18" /> Осмотр и проверка детали до оплаты
                  </li>
                  <li>
                    <IconCheck width="18" height="18" /> Возврат в течение 14 дней
                  </li>
                </ul>
                <Link to="/pickup" className="btn btn--primary btn--sm">
                  Выбрать пункт выдачи
                </Link>
              </div>
            ) : null}
          </div>
        </section>

        {related.length > 0 ? (
          <section className="section section--tight" aria-labelledby="related-title">
            <header className="section__head">
              <div>
                <p className="kicker">Из той же категории</p>
                <h2 id="related-title">Похожие товары</h2>
              </div>
            </header>
            <div className="product-grid">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {wizardOpen ? <ReviewWizard product={product} onClose={() => setWizardOpen(false)} /> : null}
    </div>
  )
}
