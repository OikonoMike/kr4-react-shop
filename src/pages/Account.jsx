import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PICKUP_POINTS, PRODUCT_BY_ID } from '../data/catalog.js'
import { useStore } from '../context/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Breadcrumbs } from '../components/ui.jsx'
import { formatDate, formatPrice, orderStatusLabel } from '../lib/format.js'
import { api } from '../lib/api.js'
import { clearSession, readSession, saveSession } from '../lib/auth.js'

const TABS = [
  { id: 'profile', label: 'Профиль' },
  { id: 'orders', label: 'Заказы' },
  { id: 'favorites', label: 'Избранное' },
]

export default function Account() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((item) => item.id === params.get('tab')) ? params.get('tab') : 'profile'
  const { orders, favorites, compare, cartCount } = useStore()
  const [session, setSession] = useState(() => readSession())
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const favoriteProducts = favorites.map((id) => PRODUCT_BY_ID[id]).filter(Boolean)

  const resetData = () => {
    ;['gm:cart', 'gm:favorites', 'gm:compare', 'gm:orders', 'gm:reviews', 'gm:promo'].forEach((key) =>
      localStorage.removeItem(key),
    )
    window.location.reload()
  }

  const submitAuth = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password }
      const result = mode === 'login' ? await api.login(payload) : await api.register(payload)
      const next = { token: result.token, user: result.user }
      saveSession(next)
      setSession(next)
      setForm({ name: '', email: '', password: '' })
    } catch (requestError) {
      setError(
        requestError.name === 'AbortError'
          ? 'Сервер не отвечает. Запустите API: cd go && go run .'
          : requestError.message,
      )
    } finally {
      setBusy(false)
    }
  }

  const logout = async () => {
    if (session?.token) {
      api.logout(session.token).catch(() => {})
    }
    clearSession()
    setSession(null)
  }

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Личный кабинет' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">Личный кабинет</p>
            <h1>{session ? `Здравствуйте, ${session.user.name}` : 'Вход и регистрация'}</h1>
          </div>
        </header>

        <div className="account-layout">
          <aside className="account-card">
            <span className="account-card__avatar" aria-hidden="true">
              {session ? session.user.name.slice(0, 1).toUpperCase() : 'Г'}
            </span>
            <h2>{session ? session.user.name : 'Гость'}</h2>
            <p className="account-card__mail">{session ? session.user.email : 'Войдите, чтобы видеть заказы'}</p>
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
            {session ? (
              <button type="button" className="btn btn--ghost btn--sm btn--block" onClick={logout}>
                Выйти
              </button>
            ) : null}
            <button type="button" className="btn btn--ghost btn--sm btn--block" onClick={resetData}>
              Сбросить демо-данные
            </button>
          </aside>

          <div className="account-main">
            {tab === 'profile' ? (
              session ? (
                <section className="panel" aria-labelledby="profile-title">
                  <h2 id="profile-title">Профиль</h2>
                  <dl className="profile-grid">
                    <div>
                      <dt>Имя</dt>
                      <dd>{session.user.name}</dd>
                    </div>
                    <div>
                      <dt>Почта</dt>
                      <dd>{session.user.email}</dd>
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
                  <p className="muted">
                    Аккаунт хранится на сервере Go: регистрация, вход и выход выполняются через REST API.
                  </p>
                  <div className="panel__actions">
                    <Link to="/pickup" className="btn btn--primary btn--sm">
                      Пункт выдачи
                    </Link>
                    <Link to="/catalog?promo=1" className="btn btn--ghost btn--sm">
                      Смотреть акции
                    </Link>
                  </div>
                </section>
              ) : (
                <section className="panel auth" aria-labelledby="auth-title">
                  <div className="auth__tabs" role="tablist" aria-label="Вход или регистрация">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'login'}
                      className={`auth__tab${mode === 'login' ? ' is-active' : ''}`}
                      onClick={() => {
                        setMode('login')
                        setError('')
                      }}
                    >
                      Вход
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'register'}
                      className={`auth__tab${mode === 'register' ? ' is-active' : ''}`}
                      onClick={() => {
                        setMode('register')
                        setError('')
                      }}
                    >
                      Регистрация
                    </button>
                  </div>
                  <h2 id="auth-title">{mode === 'login' ? 'Вход в личный кабинет' : 'Создание аккаунта'}</h2>
                  <form className="auth__form" onSubmit={submitAuth} noValidate>
                    {mode === 'register' ? (
                      <div className="field">
                        <label htmlFor="auth-name">Имя</label>
                        <input
                          id="auth-name"
                          value={form.name}
                          onChange={(event) => setForm({ ...form, name: event.target.value })}
                          autoComplete="name"
                          placeholder="Михаил"
                        />
                      </div>
                    ) : null}
                    <div className="field">
                      <label htmlFor="auth-email">Почта</label>
                      <input
                        id="auth-email"
                        type="email"
                        value={form.email}
                        onChange={(event) => setForm({ ...form, email: event.target.value })}
                        autoComplete="email"
                        placeholder="you@example.ru"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="auth-password">Пароль</label>
                      <input
                        id="auth-password"
                        type="password"
                        value={form.password}
                        onChange={(event) => setForm({ ...form, password: event.target.value })}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        placeholder="Не короче 6 символов"
                        aria-describedby="auth-hint"
                      />
                    </div>
                    {error ? (
                      <p className="form-error" role="alert">
                        {error}
                      </p>
                    ) : null}
                    <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
                      {busy ? 'Отправляем…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
                    </button>
                    <p className="field__hint" id="auth-hint">
                      Проверка логина и пароля выполняется на Go-сервере по адресу {api.base}. Запуск:{' '}
                      <code>cd go &amp;&amp; go run .</code>
                    </p>
                  </form>
                </section>
              )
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
                  <p className="muted">Сердечко на карточке сохраняет товар здесь.</p>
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
      </div>
    </div>
  )
}
