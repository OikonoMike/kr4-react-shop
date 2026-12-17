import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BRAND, CATEGORIES, PICKUP_POINTS, PRODUCTS, REVIEWS } from '../data/catalog.js'
import { api } from '../lib/api.js'
import { useStore } from '../context/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { CountUp, Reveal } from '../components/effects.jsx'
import { Stars, artUrl } from '../components/ui.jsx'
import { IconCheck, IconPin, IconSearch, IconShield, IconStar, IconTruck, IconWrench } from '../components/icons.jsx'
import { formatPrice } from '../lib/format.js'

const BASE = import.meta.env.BASE_URL

const FEATURES = [
  {
    icon: IconShield,
    title: 'Проверка совместимости',
    text: 'В карточке указаны модели и поколения: сверяйте артикул и год выпуска до оплаты.',
  },
  {
    icon: IconTruck,
    title: 'Доставка от 1 дня',
    text: 'Самовывоз из пункта на проспекте Вернадского — бесплатно. Курьером — от 8 000 ₽.',
  },
  {
    icon: IconWrench,
    title: 'Гарантия до 36 месяцев',
    text: 'Официальная гарантия производителя и возврат в течение 14 дней без объяснения причин.',
  },
  {
    icon: IconStar,
    title: 'Рейтинг',
    dynamic: true,
    text: 'Оценки ставим только после получения заказа — поэтому им можно верить.',
  },
]

const POPULAR = PRODUCTS.filter((product) => product.tag === 'Хит' || product.rating >= 4.8).slice(0, 4)

export default function Home() {
  const [query, setQuery] = useState('')
  const [average, setAverage] = useState(() => {
    const ratings = REVIEWS.map((review) => review.rating)
    return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
  })
  const navigate = useNavigate()
  const { userReviews } = useStore()

  useEffect(() => {
    const ratings = [...REVIEWS, ...userReviews].map((review) => review.rating)
    api
      .averageRating(ratings)
      .then((data) => setAverage(Number(data.average.toFixed(1))))
      .catch(() => {})
  }, [userReviews])

  const submit = (event) => {
    event.preventDefault()
    navigate(query.trim() ? `/catalog?q=${encodeURIComponent(query.trim())}` : '/catalog')
  }

  const copyPromo = async () => {
    try {
      await navigator.clipboard.writeText('GARAGE10')
      notify('Промокод GARAGE10 скопирован')
    } catch (error) {
      notify('Промокод GARAGE10: скидка 10% на первый заказ', 'info')
    }
  }

  return (
    <>
      <section className="hero">
        <div className="hero__grid-bg" aria-hidden="true" />
        <div className="shell hero__inner">
          <div className="hero__content">
            <p className="kicker">
              <span className="kicker__dot" aria-hidden="true" /> Маркетплейс автозапчастей · {BRAND.city}
            </p>
            <h1 className="hero__title">
              Запчасти, которые <span>держат дорогу</span>
            </h1>
            <p className="hero__lead">
              Запчасти проверенных брендов: тормоза, фильтры, масла, электрика и подвеска. Подбор
              по артикулу, доставка в пункт выдачи и гарантия до 36 месяцев.
            </p>

            <form className="hero__search" onSubmit={submit} role="search">
              <label className="visually-hidden" htmlFor="hero-search">
                Поиск по каталогу: название, бренд или артикул
              </label>
              <IconSearch width="20" height="20" />
              <input
                id="hero-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Введите артикул или название детали"
              />
              <button type="submit" className="btn btn--primary">
                Найти
              </button>
            </form>

            <div className="hero__chips">
              {CATEGORIES.slice(0, 4).map((category) => (
                <Link key={category.id} to={`/catalog?category=${category.id}`} className="chip chip--link">
                  {category.name}
                </Link>
              ))}
              <Link to="/catalog" className="chip chip--link chip--ghost">
                Все категории
              </Link>
            </div>

            <dl className="hero__stats">
              <div>
                <dt>Товаров в каталоге</dt>
                <dd>
                  <CountUp value={18} duration={2600} />
                </dd>
              </div>
              <div>
                <dt>Пункт выдачи</dt>
                <dd>
                  1
                </dd>
              </div>
              <div>
                <dt>Средний рейтинг</dt>
                <dd>
                  <span className="stat-star" aria-hidden="true">★</span> {average.toFixed(1).replace('.', ',')} <span>/ 5</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="hero__visual">
            <picture>
              <source media="(max-width: 640px)" srcSet={`${BASE}images/hero-car-480.png`} />
              <source media="(max-width: 1100px)" srcSet={`${BASE}images/hero-car-960.png`} />
              <img
                src={`${BASE}images/hero-car-1440.png`}
                alt="Автомобиль доставки Гараж-Маркета в профиль, вид справа: тёмное купе с двумя дверями и ручками, золотыми колёсными дисками и светлой фарой, на тёмном фоне с золотыми кольцами и красным свечением"
                width="1440"
                height="1037"
                fetchPriority="high"
              />
            </picture>
            <div className="hero__badge hero__badge--one">
              <span className="hero__badge-icon" aria-hidden="true">
                <IconCheck width="18" height="18" />
              </span>
              <span>
                <strong>18 товаров</strong>
                <small>в наличии</small>
              </span>
            </div>
            <div className="hero__badge hero__badge--two">
              <span className="hero__badge-icon hero__badge-icon--gold" aria-hidden="true">
                <IconPin width="18" height="18" />
              </span>
              <span>
                <strong>ПВЗ</strong>
                <small>пр. Вернадского, 78</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="categories-title">
        <div className="shell">
          <header className="section__head">
            <div>
              <p className="kicker">Каталог</p>
              <h2 id="categories-title">Что ищем сегодня</h2>
            </div>
            <Link to="/catalog" className="link-arrow">
              Смотреть все товары
            </Link>
          </header>
          <ul className="category-grid">
            {CATEGORIES.map((category, index) => (
              <li key={category.id}>
                <Reveal delay={index * 60}>
                  <Link to={`/catalog?category=${category.id}`} className="category-card">
                    <img src={artUrl(category.art)} alt="" width="120" height="120" loading="lazy" />
                    <span className="category-card__body">
                      <strong>{category.name}</strong>
                      <small>{category.short}</small>
                    </span>
                    <span className="category-card__arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="popular-title">
        <div className="shell">
          <header className="section__head">
            <div>
              <p className="kicker">Выбор покупателей</p>
              <h2 id="popular-title">Хиты недели</h2>
            </div>
            <Link to="/catalog?sort=rating" className="link-arrow">
              Смотреть всё
            </Link>
          </header>
          <div className="product-grid">
            {POPULAR.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="promo-title">
        <div className="shell">
          <div className="promo">
            <div className="promo__text">
              <p className="kicker kicker--light">Первый заказ</p>
              <h2 id="promo-title">
                Скидка 10% на всё <span>по промокоду</span>
              </h2>
              <p>
                Скопируйте код и введите его в корзине. Скидка действует на заказ от 3 000 ₽ и суммируется с акциями
                категории.
              </p>
            </div>
            <button type="button" className="promo__code" onClick={copyPromo}>
              <span className="promo__code-name">GARAGE10</span>
              <span className="promo__code-hint">нажмите, чтобы скопировать</span>
            </button>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="features-title">
        <div className="shell">
          <header className="section__head">
            <div>
              <p className="kicker">Почему нас выбирают</p>
              <h2 id="features-title">Четыре причины не искать дальше</h2>
            </div>
          </header>
          <ul className="feature-grid">
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <li key={feature.title} className="feature">
                  <span className="feature__icon" aria-hidden="true">
                    <Icon width="24" height="24" />
                  </span>
                  <h3>{feature.dynamic ? `Рейтинг ${average.toFixed(1).replace('.', ',')} из 5` : feature.title}</h3>
                  <p>{feature.text}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="pickup-title">
        <div className="shell">
          <div className="split">
            <div className="split__text">
              <p className="kicker">Выдача</p>
              <h2 id="pickup-title">Закажите и заберите самовывозом</h2>
              <p>
                Пункт выдачи на проспекте Вернадского, 78 — в пяти минутах от метро «Юго-Западная». Заказ хранится 7 дней, забрать можно с 09:00 до 22:00.
                Проверьте наличие свободных ячеек перед оформлением.
              </p>
              <ul className="check-list">
                <li>
                  <IconCheck width="18" height="18" /> Хранение заказа до 7 дней
                </li>
                <li>
                  <IconCheck width="18" height="18" /> Проверка детали до оплаты
                </li>
                <li>
                  <IconCheck width="18" height="18" /> Возврат прямо в пункте выдачи
                </li>
              </ul>
              <Link to="/pickup" className="btn btn--gold">
                Показать на карте
              </Link>
            </div>
            <ul className="pickup-mini">
              {PICKUP_POINTS.slice(0, 3).map((point) => (
                <li key={point.id} className="pickup-mini__item">
                  <div className="pickup-mini__head">
                    <strong>{point.name}</strong>
                    <span className="pickup-mini__rating">★ {point.rating}</span>
                  </div>
                  <p>{point.address}</p>
                  <p className="pickup-mini__meta">
                    м. {point.metro} · {point.hours}
                  </p>
                </li>
              ))}
              <li className="pickup-mini__more">
                <Link className="link-arrow" to="/pickup">
                  Адрес и часы
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="reviews-title">
        <div className="shell">
          <header className="section__head">
            <div>
              <p className="kicker">Отзывы</p>
              <h2 id="reviews-title">Что пишут после установки</h2>
            </div>
          </header>
          <ul className="review-grid">
            {REVIEWS.slice(0, 3).map((review) => {
              const product = PRODUCTS.find((item) => item.id === review.productId)
              return (
                <li key={review.id} className="review-card">
                  <div className="review-card__head">
                    <strong>{review.author}</strong>
                    <Stars value={review.rating} label={`Оценка ${review.rating} из 5`} />
                  </div>
                  {review.text ? <p className="review-card__text">«{review.text}»</p> : null}
                  <p className="review-card__product">
                    {product ? <Link to={`/product/${product.id}`}>{product.name}</Link> : null}
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className="shell">
          <header className="section__head">
            <div>
              <p className="kicker">Вопросы</p>
              <h2 id="faq-title">Частые вопросы</h2>
            </div>
          </header>
          <div className="faq-list">
            <details>
              <summary>Как понять, что деталь подойдёт к моей машине?</summary>
              <p>
                В карточке товара есть блок «Совместимость» с моделями и поколениями. Если сомневаетесь — напишите в
                чат: подскажем по артикулу и году выпуска.
              </p>
            </details>
            <details>
              <summary>Сколько идёт доставка в пункт выдачи?</summary>
              <p>
                Самовывоз бесплатный, от одного дня. Курьером по Москве — 490 ₽, бесплатно от 8 000 ₽. Заказ хранится в пункте
                выдачи семь дней.
              </p>
            </details>
            <details>
              <summary>Можно осмотреть деталь до оплаты?</summary>
              <p>
                Да. В пункте выдачи можно вскрыть упаковку и сверить артикул с заказом. Если деталь не подошла —
                оформите возврат на месте.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="cta">
            <div>
              <h2>Не нашли деталь по артикулу?</h2>
              <p>
                Напишите в чат — подберём аналог и проверим совместимость. Среднее время ответа — две минуты. Или
                позвоните: {BRAND.phone}.
              </p>
            </div>
            <div className="cta__actions">
              <Link to="/catalog" className="btn btn--primary">
                Открыть каталог
              </Link>
              <Link to="/pickup" className="btn btn--ghost">
                Пункт выдачи
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
