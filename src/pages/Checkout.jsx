import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PICKUP_POINTS, PRODUCT_BY_ID, PROMO_CODES } from '../data/catalog.js'
import { useStore } from '../context/StoreContext.jsx'
import { Breadcrumbs, Art } from '../components/ui.jsx'
import { deliveryCost, formatPrice, orderStatusLabel } from '../lib/format.js'

const money = (value) => formatPrice(value)

function formatPhone(raw) {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`
  if (!digits.startsWith('7')) digits = `7${digits}`
  digits = digits.slice(0, 11)
  const parts = [
    '+7',
    digits.slice(1, 4),
    digits.slice(4, 7),
    digits.slice(7, 9),
    digits.slice(9, 11),
  ]
  let result = parts[0]
  if (parts[1]) result += ` (${parts[1]}`
  if (parts[1].length === 3) result += ')'
  if (parts[2]) result += ` ${parts[2]}`
  if (parts[3]) result += `-${parts[3]}`
  if (parts[4]) result += `-${parts[4]}`
  return result
}

export default function Checkout() {
  const { cart, cartTotal, clearCart, placeOrder } = useStore()
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    method: 'pickup',
    pvz: PICKUP_POINTS[0].id,
    payment: 'card',
    address: '',
    comment: '',
    consent: false,
  })
  const [errors, setErrors] = useState({})
  const [order, setOrder] = useState(null)
  const formRef = useRef(null)

  const promo = (() => {
    try {
      return localStorage.getItem('gm:promo') || ''
    } catch (error) {
      return ''
    }
  })()

  const totals = useMemo(() => {
    const promoData = promo ? PROMO_CODES[promo] : null
    const promoDiscount = promoData && cartTotal >= promoData.minTotal ? Math.round((cartTotal * promoData.percent) / 100) : 0
    const delivery =
      form.method === 'pickup'
        ? deliveryCost(cartTotal - promoDiscount)
        : cartTotal - promoDiscount >= 8000
          ? 0
          : 490
    return { promoDiscount, delivery, total: cartTotal - promoDiscount + delivery }
  }, [cartTotal, form.method, promo])

  const point = PICKUP_POINTS.find((item) => item.id === form.pvz)

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Укажите имя — минимум 2 символа'
    const digits = form.phone.replace(/\D/g, '')
    if (digits.length !== 11) next.phone = 'Телефон в формате +7 (999) 123-45-67'
    if (!/^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-Я]{2,}$/.test(form.email.trim())) next.email = 'Проверьте адрес почты: нужен вид name@mail.ru'
    if (form.method === 'pickup' && !form.pvz) next.pvz = 'Выберите пункт выдачи'
    if (form.method === 'courier' && form.address.trim().length < 10) next.address = 'Укажите улицу, дом и квартиру'
    if (!form.consent) next.consent = 'Без согласия на обработку данных заказ не оформить'
    return next
  }

  const submit = (event) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      const first = formRef.current?.querySelector('[aria-invalid="true"]')
      first?.focus()
      return
    }
    const created = placeOrder({
      items: cart.map((line) => ({
        id: line.id,
        name: PRODUCT_BY_ID[line.id].name,
        price: PRODUCT_BY_ID[line.id].price,
        qty: line.qty,
      })),
      total: totals.total,
      method: form.method,
      pvz: form.method === 'pickup' ? form.pvz : null,
      payment: form.payment,
      address: form.method === 'courier' ? form.address.trim() : null,
      customer: { name: form.name.trim(), phone: form.phone, email: form.email.trim() },
      comment: form.comment.trim(),
    })
    setOrder(created)
    clearCart()
  }

  if (order) {
    const pointInfo = PICKUP_POINTS.find((item) => item.id === order.pvz)
    return (
      <div className="page">
        <div className="shell">
          <div className="success">
            <p className="success__icon" aria-hidden="true">
              ✓
            </p>
            <h1>Заказ {order.id} оформлен</h1>
            <p className="success__lead">
              {order.method === 'pickup'
                ? `Заберите заказ: ${pointInfo?.name}, ${pointInfo?.address}.`
                : `Курьер привезёт заказ по адресу: ${order.address}. Менеджер позвонит для уточнения.`}
            </p>
            <dl className="success__list">
              <div>
                <dt>Статус</dt>
                <dd>{orderStatusLabel(order.status)}</dd>
              </div>
              <div>
                <dt>Оплата</dt>
                <dd>{order.payment === 'card' ? 'Картой онлайн' : 'При получении'}</dd>
              </div>
              <div>
                <dt>Сумма</dt>
                <dd>{money(order.total)}</dd>
              </div>
              <div>
                <dt>Телефон</dt>
                <dd>{order.customer.phone}</dd>
              </div>
            </dl>
            <div className="success__actions">
              <Link to="/account?tab=orders" className="btn btn--primary">
                Мои заказы
              </Link>
              <Link to="/catalog" className="btn btn--ghost">
                Вернуться в каталог
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (cart.length === 0) {
    return (
      <div className="page">
        <div className="shell empty">
          <h1>Корзина пуста</h1>
          <p>Добавьте товары — и вернитесь к оформлению. Это займёт минуту.</p>
          <Link className="btn btn--primary" to="/catalog">
            В каталог
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Корзина', to: '/cart' }, { label: 'Оформление' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">Шаг 2 из 2</p>
            <h1>Оформление заказа</h1>
            <p className="page__lead">
              Проверьте контакты и выберите способ получения. Стоимость доставки пересчитывается автоматически.
            </p>
          </div>
        </header>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={submit} noValidate ref={formRef}>
            {Object.keys(errors).length > 0 ? (
              <p className="form-error form-error--summary" role="alert">
                Проверьте выделенные поля: данные не сохранятся, пока форма не заполнена корректно.
              </p>
            ) : null}
            <fieldset className="checkout-form__group">
              <legend>Получатель</legend>
              <div className="field">
                <label htmlFor="name">Имя и фамилия *</label>
                <input
                  id="name"
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                  placeholder="Иван Петров"
                />
                {errors.name ? (
                  <p className="form-error" id="name-error" role="alert">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="phone">Телефон *</label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={(event) => update('phone', formatPhone(event.target.value))}
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
                    placeholder="+7 (999) 123-45-67"
                  />
                  {errors.phone ? (
                    <p className="form-error" id="phone-error" role="alert">
                      {errors.phone}
                    </p>
                  ) : (
                    <p className="field__hint" id="phone-hint">
                      Формат: +7 (999) 123-45-67
                    </p>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="email">Почта *</label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(event) => update('email', event.target.value)}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : 'email-hint'}
                    placeholder="ivan@mail.ru"
                  />
                  {errors.email ? (
                    <p className="form-error" id="email-error" role="alert">
                      {errors.email}
                    </p>
                  ) : (
                    <p className="field__hint" id="email-hint">
                      Формат: email@example.ru
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            <fieldset className="checkout-form__group">
              <legend>Получение</legend>
              <div className="radio-row">
                <label className={`tile${form.method === 'pickup' ? ' is-active' : ''}`}>
                  <input
                    type="radio"
                    name="method"
                    value="pickup"
                    checked={form.method === 'pickup'}
                    onChange={() => update('method', 'pickup')}
                  />
                  <strong>Пункт выдачи</strong>
                  <small>Самовывоз бесплатно, от 1 дня</small>
                </label>
                <label className={`tile${form.method === 'courier' ? ' is-active' : ''}`}>
                  <input
                    type="radio"
                    name="method"
                    value="courier"
                    checked={form.method === 'courier'}
                    onChange={() => update('method', 'courier')}
                  />
                  <strong>Курьером</strong>
                  <small>По Москве и МО, бесплатно от 8 000 ₽, иначе 490 ₽</small>
                </label>
              </div>

              {form.method === 'pickup' ? (
                <div className="field">
                  <label htmlFor="pvz">Пункт выдачи *</label>
                  <select
                    id="pvz"
                    value={form.pvz}
                    onChange={(event) => update('pvz', event.target.value)}
                    aria-invalid={Boolean(errors.pvz)}
                    aria-describedby={errors.pvz ? 'pvz-error' : 'pvz-hint'}
                  >
                    {PICKUP_POINTS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} — {item.metro}, {item.hours}
                      </option>
                    ))}
                  </select>
                  {errors.pvz ? (
                    <p className="form-error" id="pvz-error" role="alert">
                      {errors.pvz}
                    </p>
                  ) : (
                    <p className="field__hint" id="pvz-hint">
                  {point ? point.address : ''}
                    </p>
                  )}
                </div>
              ) : null}

              {form.method === 'courier' ? (
                <div className="field">
                  <label htmlFor="address">Адрес доставки *</label>
                  <input
                    id="address"
                    value={form.address}
                    onChange={(event) => update('address', event.target.value)}
                    autoComplete="street-address"
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? 'address-error' : 'address-hint'}
                    placeholder="Москва, улица Ленина, дом 1, квартира 10"
                  />
                  {errors.address ? (
                    <p className="form-error" id="address-error" role="alert">
                      {errors.address}
                    </p>
                  ) : (
                    <p className="field__hint" id="address-hint">
                      Курьер привезёт заказ по этому адресу
                    </p>
                  )}
                </div>
              ) : null}
            </fieldset>

            <p className="checkout-note">
              Самовывоз бесплатный. Курьером по Москве и МО — 490 ₽, бесплатно от 8 000 ₽.
            </p>

            <fieldset className="checkout-form__group">
              <legend>Оплата</legend>
              <div className="radio-column">
                <label className="radio">
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={form.payment === 'card'}
                    onChange={() => update('payment', 'card')}
                  />
                  <span>Картой онлайн</span>
                </label>
                <label className="radio">
                  <input
                    type="radio"
                    name="payment"
                    value="cash"
                    checked={form.payment === 'cash'}
                    onChange={() => update('payment', 'cash')}
                  />
                  <span>При получении</span>
                </label>
              </div>
            </fieldset>

            <fieldset className="checkout-form__group">
              <legend>Комментарий</legend>
              <div className="field">
                <label htmlFor="comment">Что уточнить по заказу</label>
                <textarea
                  id="comment"
                  rows="4"
                  value={form.comment}
                  onChange={(event) => update('comment', event.target.value)}
                  placeholder="Например: нужна деталь для Octavia III 2016, 1.4 TSI"
                />
              </div>
              <label className="checkbox checkbox--consent">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(event) => update('consent', event.target.checked)}
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={errors.consent ? 'consent-error' : undefined}
                />
                <span>Согласен с политикой обработки персональных данных *</span>
              </label>
              {errors.consent ? (
                <p className="form-error" id="consent-error" role="alert">
                  {errors.consent}
                </p>
              ) : null}
            </fieldset>

            <button type="submit" className="btn btn--primary btn--lg btn--block">
              Подтвердить заказ на {money(totals.total)}
            </button>
          </form>

          <aside className="checkout-summary" aria-labelledby="checkout-summary-title">
            <h2 id="checkout-summary-title">Ваш заказ</h2>
            <ul className="checkout-items">
              {cart.map((line) => {
                const product = PRODUCT_BY_ID[line.id]
                if (!product) return null
                return (
                  <li key={line.id}>
                    <Art product={product} className="checkout-items__img" sizes="56px" />
                    <span className="checkout-items__text">
                      <strong>{product.name}</strong>
                      <small>
                        {line.qty} × {money(product.price)}
                      </small>
                    </span>
                    <span>{money(product.price * line.qty)}</span>
                  </li>
                )
              })}
            </ul>
            <dl className="summary">
              <div>
                <dt>Товары</dt>
                <dd>{money(cartTotal)}</dd>
              </div>
              {totals.promoDiscount > 0 ? (
                <div className="summary__sale">
                  <dt>Промокод {promo}</dt>
                  <dd>−{money(totals.promoDiscount)}</dd>
                </div>
              ) : null}
              <div>
                <dt>Доставка</dt>
                <dd>{totals.delivery === 0 ? 'Бесплатно' : money(totals.delivery)}</dd>
              </div>
              <div className="summary__total">
                <dt>Итого</dt>
                <dd>{money(totals.total)}</dd>
              </div>
            </dl>
            <Link to="/cart" className="link-arrow">
              Изменить корзину
            </Link>
          </aside>
        </div>
      </div>
    </div>
  )
}
