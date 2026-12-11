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

const PHONE_RE = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-Я]{2,}$/

function formatPhone(raw) {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`
  if (!digits.startsWith('7')) digits = `7${digits}`
  digits = digits.slice(0, 11)
  const parts = ['+7', digits.slice(1, 4), digits.slice(4, 7), digits.slice(7, 9), digits.slice(9, 11)]
  let result = parts[0]
  if (parts[1]) result += ` (${parts[1]}`
  if (parts[1].length === 3) result += ')'
  if (parts[2]) result += ` ${parts[2]}`
  if (parts[3]) result += `-${parts[3]}`
  if (parts[4]) result += `-${parts[4]}`
  return result
}

export default function Account() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((item) => item.id === params.get('tab')) ? params.get('tab') : 'profile'
  const { orders, favorites, compare, cartCount } = useStore()
  const [session, setSession] = useState(() => readSession())
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', consent: false })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '' })
  const [editError, setEditError] = useState('')
  const [editBusy, setEditBusy] = useState(false)

  const favoriteProducts = favorites.map((id) => PRODUCT_BY_ID[id]).filter(Boolean)

  const submitAuth = async (event) => {
    event.preventDefault()
    setError('')

    if (mode === 'register') {
      if (form.name.trim().length < 2) return setError('Укажите имя — минимум 2 символа')
      if (!EMAIL_RE.test(form.email.trim())) return setError('Проверьте адрес почты')
      if (form.phone && !PHONE_RE.test(form.phone)) return setError('Телефон в формате +7 (999) 123-45-67')
      if (form.password.length < 6) return setError('Пароль должен быть не короче 6 символов')
      if (form.password !== form.confirm) return setError('Пароли не совпадают')
      if (!form.consent) return setError('Подтвердите согласие на обработку данных')
    } else {
      if (!form.email.trim() || !form.password) return setError('Введите почту и пароль')
    }

    setBusy(true)
    try {
      const result =
        mode === 'login'
          ? await api.login({ email: form.email, password: form.password })
          : await api.register({
              name: form.name,
              email: form.email,
              phone: form.phone,
              password: form.password,
            })
      const next = { token: result.token, user: result.user }
      saveSession(next)
      setSession(next)
      setForm({ name: '', email: '', phone: '', password: '', confirm: '', consent: false })
    } catch (requestError) {
      setError(
        requestError.name === 'AbortError'
          ? 'Сервис временно недоступен. Попробуйте позже.'
          : requestError.message,
      )
    } finally {
      setBusy(false)
    }
  }

  const logout = async () => {
    if (session?.token) api.logout(session.token).catch(() => {})
    clearSession()
    setSession(null)
  }

  const startEdit = () => {
    setEditForm({
      name: session.user.name,
      email: session.user.email,
      phone: session.user.phone || '',
    })
    setEditError('')
    setEditing(true)
  }

  const saveEdit = async (event) => {
    event.preventDefault()
    if (editForm.name.trim().length < 2) return setEditError('Имя должно быть не короче 2 символов')
    if (!EMAIL_RE.test(editForm.email.trim())) return setEditError('Проверьте адрес почты')
    if (editForm.phone && !PHONE_RE.test(editForm.phone)) return setEditError('Телефон в формате +7 (999) 123-45-67')

    setEditBusy(true)
    try {
      const result = await api.updateProfile(session.token, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone,
      })
      const next = { token: session.token, user: result.user }
      saveSession(next)
      setSession(next)
      setEditing(false)
    } catch (requestError) {
      setEditError(
        requestError.name === 'AbortError'
          ? 'Сервис временно недоступен. Попробуйте позже.'
          : requestError.message,
      )
    } finally {
      setEditBusy(false)
    }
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
          </aside>

          <div className="account-main">
            {tab === 'profile' ? (
              session ? (
                <section className="panel" aria-labelledby="profile-title">
                  <div className="panel__head">
                    <h2 id="profile-title">Профиль</h2>
                    {!editing ? (
                      <button type="button" className="icon-btn" onClick={startEdit} aria-label="Редактировать профиль">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                          <path d="M4 20h4l10-10-4-4L4 16v4Z" />
                          <path d="m13.5 6.5 4 4" />
                        </svg>
                      </button>
                    ) : null}
                  </div>

                  {editing ? (
                    <form className="profile-edit" onSubmit={saveEdit} noValidate>
                      <div className="field">
                        <label htmlFor="edit-name">Имя</label>
                        <input
                          id="edit-name"
                          value={editForm.name}
                          onChange={(event) => setEditForm({ ...editForm, name: event.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="edit-email">Почта</label>
                        <input
                          id="edit-email"
                          type="email"
                          value={editForm.email}
                          onChange={(event) => setEditForm({ ...editForm, email: event.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="edit-phone">Телефон</label>
                        <input
                          id="edit-phone"
                          type="tel"
                          value={editForm.phone}
                          onChange={(event) => setEditForm({ ...editForm, phone: formatPhone(event.target.value) })}
                          placeholder="+7 (900) 123-45-67"
                        />
                      </div>
                      {editError ? (
                        <p className="form-error" role="alert">
                          {editError}
                        </p>
                      ) : null}
                      <div className="panel__actions">
                        <button type="submit" className="btn btn--primary btn--sm" disabled={editBusy}>
                          {editBusy ? 'Сохраняем…' : 'Сохранить'}
                        </button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(false)}>
                          Отмена
                        </button>
                      </div>
                    </form>
                  ) : (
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
                        <dt>Телефон</dt>
                        <dd>{session.user.phone ? session.user.phone : '—'}</dd>
                      </div>
                      <div>
                        <dt>Пункт выдачи</dt>
                        <dd>{PICKUP_POINTS[0].name}</dd>
                      </div>
                    </dl>
                  )}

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
                  <h2 id="auth-title">{mode === 'login' ? 'Вход в личный кабинет' : 'Регистрация'}</h2>
                  <form className="auth__form" onSubmit={submitAuth} noValidate>
                    {mode === 'register' ? (
                      <div className="field">
                        <label htmlFor="auth-name">
                          Имя <span className="req">*</span>
                        </label>
                        <input
                          id="auth-name"
                          value={form.name}
                          onChange={(event) => setForm({ ...form, name: event.target.value })}
                          autoComplete="name"
                          placeholder="Как вас зовут"
                        />
                      </div>
                    ) : null}
                    <div className="field">
                      <label htmlFor="auth-email">
                        E-mail <span className="req">*</span>
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        value={form.email}
                        onChange={(event) => setForm({ ...form, email: event.target.value })}
                        autoComplete="email"
                        placeholder="example@mail.ru"
                      />
                    </div>
                    {mode === 'register' ? (
                      <div className="field">
                        <label htmlFor="auth-phone">Телефон</label>
                        <input
                          id="auth-phone"
                          type="tel"
                          value={form.phone}
                          onChange={(event) => setForm({ ...form, phone: formatPhone(event.target.value) })}
                          autoComplete="tel"
                          placeholder="+7 (900) 123-45-67"
                        />
                      </div>
                    ) : null}
                    <div className="field">
                      <label htmlFor="auth-password">
                        Пароль <span className="req">*</span>
                      </label>
                      <input
                        id="auth-password"
                        type="password"
                        value={form.password}
                        onChange={(event) => setForm({ ...form, password: event.target.value })}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      />
                      {mode === 'register' ? <p className="field__hint">Не короче 6 символов</p> : null}
                    </div>
                    {mode === 'register' ? (
                      <>
                        <div className="field">
                          <label htmlFor="auth-confirm">
                            Повторите пароль <span className="req">*</span>
                          </label>
                          <input
                            id="auth-confirm"
                            type="password"
                            value={form.confirm}
                            onChange={(event) => setForm({ ...form, confirm: event.target.value })}
                            autoComplete="new-password"
                          />
                        </div>
                        <label className="checkbox checkbox--consent">
                          <input
                            type="checkbox"
                            checked={form.consent}
                            onChange={(event) => setForm({ ...form, consent: event.target.checked })}
                          />
                          <span>
                            Я согласен на обработку данных <span className="req">*</span>
                          </span>
                        </label>
                      </>
                    ) : null}
                    {error ? (
                      <p className="form-error" role="alert">
                        {error}
                      </p>
                    ) : null}
                    <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
                      {busy ? 'Отправляем…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
                    </button>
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
