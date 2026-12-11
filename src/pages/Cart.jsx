import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCT_BY_ID, PROMO_CODES } from '../data/catalog.js'
import { useStore } from '../context/StoreContext.jsx'
import { Breadcrumbs, Art } from '../components/ui.jsx'
import { IconCart, IconClose } from '../components/icons.jsx'
import { deliveryCost, formatPrice } from '../lib/format.js'
import { api } from '../lib/api.js'

export default function Cart() {
  const { cart, setQty, removeFromCart, clearCart } = useStore()
  const [promo, setPromo] = useState(() => {
    try {
      return localStorage.getItem('gm:promo') || ''
    } catch (error) {
      return ''
    }
  })
  const [promoInput, setPromoInput] = useState(promo)
  const [promoError, setPromoError] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)
  const [serverTotals, setServerTotals] = useState(null)

  const lines = cart
    .map((line) => ({ ...line, product: PRODUCT_BY_ID[line.id] }))
    .filter((line) => Boolean(line.product))

  const totals = useMemo(() => {
    const base = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0)
    const sale = lines.reduce(
      (sum, line) =>
        sum + (line.product.oldPrice ? (line.product.oldPrice - line.product.price) * line.qty : 0),
      0,
    )
    const promoData = promo ? PROMO_CODES[promo] : null
    const promoOk = promoData && base >= promoData.minTotal
    const promoDiscount = promoOk ? Math.round((base * promoData.percent) / 100) : 0
    const delivery = deliveryCost(base - promoDiscount)
    return { base, sale, promoDiscount, delivery, total: base - promoDiscount + delivery, promoOk }
  }, [lines, promo])

  useEffect(() => {
    if (lines.length === 0) {
      setServerTotals(null)
      return
    }
    const promoData = promo ? PROMO_CODES[promo] : null
    api
      .cartTotal({
        items: lines.map((line) => ({ price: line.product.price, qty: line.qty })),
        promoPercent: promoData ? promoData.percent : 0,
        method: 'pickup',
      })
      .then(setServerTotals)
      .catch(() => setServerTotals(null))
  }, [lines, promo])

  const subtotal = serverTotals ? serverTotals.subtotal : totals.base
  const discount = serverTotals ? serverTotals.discount : totals.promoDiscount
  const delivery = serverTotals ? serverTotals.delivery : totals.delivery
  const total = serverTotals ? serverTotals.total : totals.total

  useEffect(() => {
    try {
      if (promo) localStorage.setItem('gm:promo', promo)
      else localStorage.removeItem('gm:promo')
    } catch (error) {
      /* ignore */
    }
  }, [promo])

  const applyPromo = (event) => {
    event.preventDefault()
    const code = promoInput.trim().toUpperCase()
    const found = PROMO_CODES[code]
    if (!found) {
      setPromoError('Такого промокода нет. Проверьте написание.')
      setPromo('')
      return
    }
    if (totals.base < found.minTotal) {
      setPromoError(`Промокод действует от ${formatPrice(found.minTotal)}`)
      return
    }
    setPromoError('')
    setPromo(code)
    setPromoApplied(true)
  }

  const removePromo = () => {
    setPromo('')
    setPromoInput('')
    setPromoError('')
    setPromoApplied(false)
  }

  if (lines.length === 0) {
    return (
      <div className="page">
        <div className="shell">
          <Breadcrumbs items={[{ label: 'Корзина' }]} />
          <div className="empty empty--cart">
            <span className="empty__icon" aria-hidden="true">
              <IconCart width="34" height="34" />
            </span>
            <h1>Корзина пуста</h1>
            <p>Посмотрите хиты недели или подберите деталь по артикулу — доставка от одного дня.</p>
            <Link to="/catalog" className="btn btn--primary">
              Перейти в каталог
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Корзина' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">Шаг 1 из 2</p>
            <h1>Корзина</h1>
          </div>
          <button type="button" className="link-button" onClick={clearCart}>
            Очистить корзину
          </button>
        </header>

        <div className="cart-layout">
          <section className="cart-list" aria-label="Товары в корзине">
            {lines.map((line) => (
              <article className="cart-item" key={line.id}>
                <Link to={`/product/${line.product.id}`} className="cart-item__media">
                  <Art product={line.product} className="cart-item__img" sizes="120px" />
                </Link>
                <div className="cart-item__body">
                  <p className="cart-item__brand">{line.product.brand}</p>
                  <h2 className="cart-item__title">
                    <Link to={`/product/${line.product.id}`}>{line.product.name}</Link>
                  </h2>
                  <p className="cart-item__meta">
                    Артикул {line.product.sku} · Гарантия {line.product.warranty}
                  </p>
                  <div className="cart-item__controls">
                    <div className="qty qty--sm" role="group" aria-label={`Количество: ${line.product.name}`}>
                      <button
                        type="button"
                        onClick={() => setQty(line.id, line.qty - 1)}
                        disabled={line.qty <= 1}
                        aria-label="Уменьшить количество"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={line.product.stock}
                        value={line.qty}
                        onChange={(event) => setQty(line.id, Number(event.target.value) || 1)}
                        aria-label="Количество"
                      />
                      <button
                        type="button"
                        onClick={() => setQty(line.id, line.qty + 1)}
                        disabled={line.qty >= line.product.stock}
                        aria-label="Увеличить количество"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="link-button link-button--danger"
                      onClick={() => removeFromCart(line.id)}
                    >
                      <IconClose width="16" height="16" /> Удалить
                    </button>
                  </div>
                </div>
                <div className="cart-item__price">
                  <strong>{formatPrice(line.product.price * line.qty)}</strong>
                  {line.product.oldPrice ? <s>{formatPrice(line.product.oldPrice * line.qty)}</s> : null}
                </div>
              </article>
            ))}
          </section>

          <aside className="cart-summary" aria-labelledby="summary-title">
            <h2 id="summary-title">Итого</h2>
            <dl className="summary">
              <div>
                <dt>Товары ({lines.reduce((sum, line) => sum + line.qty, 0)} шт.)</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>

              {discount > 0 ? (
                <div className="summary__sale">
                  <dt>
                    Промокод {promo}
                    <button type="button" className="link-button link-button--tiny" onClick={removePromo}>
                      убрать
                    </button>
                  </dt>
                  <dd>−{formatPrice(discount)}</dd>
                </div>
              ) : null}
              <div>
                <dt>Доставка</dt>
                <dd>{delivery === 0 ? 'Бесплатно' : formatPrice(delivery)}</dd>
              </div>
              <div className="summary__total">
                <dt>К оплате</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            {totals.base < 5000 ? (
              <div className="delivery-progress">
                <p>
                  До бесплатной доставки: <strong>{formatPrice(5000 - totals.base)}</strong>
                </p>
                <div className="progress" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, (totals.base / 5000) * 100)}%` }} />
                </div>
              </div>
            ) : (
              <p className="delivery-free">Доставка бесплатная — заказ больше 5 000 ₽</p>
            )}

            <form className="promo-form" onSubmit={applyPromo}>
              <label htmlFor="promo">Промокод</label>
              <div className="promo-form__row">
                <input
                  id="promo"
                  value={promoInput}
                  onChange={(event) => setPromoInput(event.target.value)}
                  placeholder="GARAGE10"
                  autoComplete="off"
                  aria-invalid={Boolean(promoError)}
                  aria-describedby={promoError ? 'promo-error' : undefined}
                />
                <button type="submit" className="btn btn--gold btn--sm">
                  Применить
                </button>
              </div>
              {promoError ? (
                <p className="form-error" id="promo-error" role="alert">
                  {promoError}
                </p>
              ) : promoApplied && PROMO_CODES[promo] ? (
                <p className="field__success" role="status">
                  Промокод применён: −{PROMO_CODES[promo].percent}%
                </p>
              ) : (
                <p className="field__hint">Попробуйте GARAGE10 — 10% на первый заказ от 3 000 ₽.</p>
              )}
            </form>

            <Link to="/checkout" className="btn btn--primary btn--lg btn--block">
              Оформить заказ
            </Link>
            <Link to="/catalog" className="btn btn--ghost btn--block">
              Продолжить покупки
            </Link>
            <p className="cart-summary__note">
              Нажимая «Оформить заказ», вы переходите к выбору пункта выдачи и оплаты. Оплата не проводится — это учебный
              проект.
            </p>
          </aside>
        </div>
      </div>
    </div>
  )
}
