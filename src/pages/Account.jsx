import { Link, useSearchParams } from 'react-router-dom'
import { PICKUP_POINTS, PRODUCT_BY_ID } from '../data/catalog.js'
import { useStore } from '../context/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Breadcrumbs } from '../components/ui.jsx'
import { formatDate, formatPrice, orderStatusLabel } from '../lib/format.js'

const TABS = [
  { id: 'profile', label: 'Профиль' },
  { id: 'orders', label: 'Заказы' },
  { id: 'favorites', label: 'Избранное' },
]

export default function Account() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((item) => item.id === params.get('tab')) ? params.get('tab') : 'profile'
  const { orders, favorites, compare, cartCount, notify } = useStore()

  const favoriteProducts = favorites.map((id) => PRODUCT_BY_ID[id]).filter(Boolean)

  const resetData = () => {
    try {
      ;['gm:cart', 'gm:favorites', 'gm:compare', 'gm:orders', 'gm:reviews', 'gm:promo'].forEach((key) =>
        localStorage.removeItem(key),
      )
      notify('Локальные данные очищены — обновите страницу', 'info')
    } catch (error) {
      notify('Не удалось очистить данные', 'warning')
    }
  }

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Личный кабинет' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">Демо-профиль</p>
            <h1>Личный кабинет</h1>
          </div>
        </header>

        <div className="account-layout">
          <aside className="account-card">
            <span className="account-card__avatar" aria-hidden="true">
              МС
            </span>
            <h2>Михаил Слепцов</h2>
            <p className="account-card__mail">mikhail@example.ru</p>
            <ul className="account-stats">
              <li>
                <strong>{orders.length}</strong>
                <span>заказов</span>
              </li>
              <li>
                <strong>{favorites.length}</strong>
                <span>в избранном</span>
              </li>
              <li>
                <strong>{compare.length}</strong>
                <span>в сравнении</span>
              </li>
            </ul>
            <nav aria-label="Разделы кабинета">
              <ul className="account-menu">
                {TABS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`account-menu__link${tab === item.id ? ' is-active' : ''}`}
                      onClick={() => setParams(item.id === 'profile' ? {} : { tab: item.id })}
                      aria-current={tab === item.id ? 'page' : undefined}
                    >
                      {item.label}
                      {item.id === 'favorites' && favorites.length > 0 ? ` · ${favorites.length}` : ''}
                    </button>
                  </li>
                ))}
                <li>
                  <Link className="account-menu__link" to="/compare">
                    Сравнение
                  </Link>
                </li>
                <li>
                  <Link className="account-menu__link" to="/cart">
                    Корзина {cartCount > 0 ? `· ${cartCount}` : ''}
                  </Link>
                </li>
              </ul>
            </nav>
            <button type="button" className="btn btn--ghost btn--sm btn--block" onClick={resetData}>
              Очистить локальные данные
            </button>
          </aside>

          <div className="account-main">
            {tab === 'profile' ? (
              <section className="panel" aria-labelledby="profile-title">
                <h2 id="profile-title">Профиль</h2>
                <p className="muted">
                  Данные хранятся только в этом браузере: сервера у учебного проекта нет. Корзина, избранное,
                  сравнение и отзывы восстанавливаются после перезагрузки страницы.
                </p>
                <dl className="profile-grid">
                  <div>
                    <dt>Имя</dt>
                    <dd>Михаил Слепцов</dd>
                  </div>
                  <div>
                    <dt>Группа</dt>
                    <dd>ЭФБО-09-25</dd>
                  </div>
                  <div>
                    <dt>Телефон</dt>
                    <dd>+7 (999) 123-45-67</dd>
                  </div>
                  <div>
                    <dt>Почта</dt>
                    <dd>mikhail@example.ru</dd>
                  </div>
                  <div>
                    <dt>Любимый пункт выдачи</dt>
                    <dd>{PICKUP_POINTS[0].name}</dd>
                  </div>
                  <div>
                    <dt>Скидка</dt>
                    <dd>10% по промокоду GARAGE10</dd>
                  </div>
                </dl>
                <div className="panel__actions">
                  <Link to="/pickup" className="btn btn--primary btn--sm">
                    Выбрать пункт выдачи
                  </Link>
                  <Link to="/catalog?promo=1" className="btn btn--ghost btn--sm">
                    Смотреть акции
                  </Link>
                </div>
              </section>
            ) : null}

            {tab === 'orders' ? (
              <section className="panel" aria-labelledby="orders-title">
                <h2 id="orders-title">Заказы</h2>
                {orders.length === 0 ? (
                  <div className="empty empty--inline">
                    <p>Заказов пока нет. Оформите первый — и он появится здесь со статусом.</p>
                    <Link to="/catalog" className="btn btn--primary btn--sm">
                      В каталог
                    </Link>
                  </div>
                ) : (
                  <ul className="order-list">
                    {orders.map((order) => {
                      const point = PICKUP_POINTS.find((item) => item.id === order.pvz)
                      return (
                        <li key={order.id} className="order">
                          <div className="order__head">
                            <div>
                              <strong>Заказ {order.id}</strong>
                              <time dateTime={order.date}>{formatDate(order.date)}</time>
                            </div>
                            <span className={`order__status order__status--${order.status}`}>
                              {orderStatusLabel(order.status)}
                            </span>
                          </div>
                          <ul className="order__items">
                            {order.items.map((item) => (
                              <li key={`${order.id}-${item.id}`}>
                                <span>
                                  {item.name} × {item.qty}
                                </span>
                                <span>{formatPrice(item.price * item.qty)}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="order__foot">
                            <span>
                              {order.method === 'pickup' && point ? `${point.name}, ${point.metro}` : 'Курьером по Москве'}
                            </span>
                            <strong>{formatPrice(order.total)}</strong>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>
            ) : null}

            {tab === 'favorites' ? (
              <section aria-labelledby="favorites-title">
                <div className="panel panel--flat">
                  <h2 id="favorites-title">Избранное</h2>
                  <p className="muted">Сердечко на карточке сохраняет товар здесь. Данные живут в localStorage.</p>
                </div>
                {favoriteProducts.length === 0 ? (
                  <div className="empty empty--inline">
                    <p>Пока пусто. Добавьте товары сердечком — они появятся в этом списке.</p>
                    <Link to="/catalog" className="btn btn--primary btn--sm">
                      В каталог
                    </Link>
                  </div>
                ) : (
                  <div className="product-grid">
                    {favoriteProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </section>
            ) : null}
          </div>
        </div>

        <section className="account-hint">
          <h2>Данные в кабинете</h2>
          <p>
            Заказы, избранное и отзывы сохраняются в <code>localStorage</code> под ключами <code>gm:orders</code>,{' '}
            <code>gm:favorites</code> и <code>gm:reviews</code>. Очистка данных возвращает демо-состояние.
          </p>
        </section>
      </div>
    </div>
  )
}
