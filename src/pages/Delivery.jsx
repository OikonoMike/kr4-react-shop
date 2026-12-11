import { Link } from 'react-router-dom'
import { Breadcrumbs } from '../components/ui.jsx'
import { IconCheck, IconShield, IconTruck, IconWrench } from '../components/icons.jsx'
import { formatPrice } from '../lib/format.js'

export default function Delivery() {
  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Доставка и оплата' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">Условия</p>
            <h1>Доставка и оплата</h1>
            <p className="page__lead">
              Доставляем по Москве и Московской области. Заказ можно забрать в пункте выдачи на проспекте Вернадского
              или получить курьером.
            </p>
          </div>
        </header>

        <div className="info-grid">
          <article className="info-card">
            <IconTruck width="24" height="24" />
            <h2>Пункт выдачи</h2>
            <p>От одного дня. Бесплатно при заказе от {formatPrice(5000)}. Хранение — семь дней.</p>
          </article>
          <article className="info-card">
            <IconTruck width="24" height="24" />
            <h2>Курьером</h2>
            <p>Москва и МО, на следующий день. {formatPrice(490)}, бесплатно при заказе от {formatPrice(8000)}.</p>
          </article>
          <article className="info-card">
            <IconShield width="24" height="24" />
            <h2>Оплата</h2>
            <p>Картой онлайн или при получении. Чек приходит на почту после оформления.</p>
          </article>
          <article className="info-card">
            <IconWrench width="24" height="24" />
            <h2>Проверка детали</h2>
            <p>Вскрыть упаковку и сверить артикул можно до оплаты в пункте выдачи.</p>
          </article>
        </div>

        <section className="section section--tight" aria-labelledby="delivery-rules-title">
          <header className="section__head">
            <div>
              <p className="kicker">Подробно</p>
              <h2 id="delivery-rules-title">Как проходит доставка</h2>
            </div>
          </header>
          <div className="panel">
            <ul className="check-list">
              <li>
                <IconCheck width="18" height="18" /> Бесплатная доставка по Москве и МО при заказе от{' '}
                {formatPrice(8000)}.
              </li>
              <li>
                <IconCheck width="18" height="18" /> Заказ собирается в день оплаты, курьер приезжает на следующий день.
              </li>
              <li>
                <IconCheck width="18" height="18" /> В пункт выдачи заказ приходит от одного дня, хранение — семь дней.
              </li>
              <li>
                <IconCheck width="18" height="18" /> Возврат в течение 14 дней, если деталь не устанавливалась.
              </li>
            </ul>
            <p className="muted">
              Стоимость доставки пересчитывается в корзине и при оформлении заказа: итоговая сумма всегда видна до
              подтверждения.
            </p>
            <Link className="btn btn--primary btn--sm" to="/pickup">
              Пункт выдачи на схеме
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
