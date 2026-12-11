import { Link } from 'react-router-dom'
import { PICKUP_POINTS } from '../data/catalog.js'
import { Breadcrumbs } from '../components/ui.jsx'
import { IconPin } from '../components/icons.jsx'

export default function Pickup() {
  const point = PICKUP_POINTS[0]

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Пункт выдачи' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">Москва · проспект Вернадского</p>
            <h1>Пункт выдачи заказов</h1>
            <p className="page__lead">
              Проверьте комплектность и оплатите картой на месте. Хранение заказа — 7 дней, выдача
              работает до 22:00.
            </p>
          </div>
        </header>

        <div className="pickup-layout">
          <div className="pickup-map-wrap">
            <iframe
              className="pickup-map pickup-map--live"
              title="Яндекс Карта: пункт выдачи Гараж-Маркет, Москва, проспект Вернадского, 78"
              src="https://yandex.ru/map-widget/v1/?text=%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%2C%20%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82%20%D0%92%D0%B5%D1%80%D0%BD%D0%B0%D0%B4%D1%81%D0%BA%D0%BE%D0%B3%D0%BE%2C%2078&z=16"
              loading="lazy"
              allowFullScreen
            />
            <p className="pickup-map__hint">Пункт выдачи — в пяти минутах пешком от метро «Юго-Западная».</p>
          </div>

          <article className="pickup-card pickup-card--single">
            <div className="pickup-card__head">
              <span className="pickup-card__num" aria-hidden="true">
                1
              </span>
              <div>
                <h2>{point.name}</h2>
                <p className="pickup-card__address">
                  <IconPin width="16" height="16" /> {point.address}
                </p>
              </div>
              <span className="pickup-card__rating" aria-label={`Рейтинг ${point.rating} из 5`}>
                ★ {point.rating}
              </span>
            </div>
            <p className="pickup-card__meta">
              м. {point.metro} · {point.distance} · {point.hours}
            </p>
            <p className="pickup-card__text">
              Приём заказов из Москвы и регионов, оплата картой и наличными. Возврат оформляется здесь
              же — деньги приходят на карту в течение трёх рабочих дней.
            </p>
            <div className="pickup-card__foot">
              <Link to="/checkout" className="btn btn--gold">
                Забрать здесь
              </Link>
            </div>
          </article>
        </div>

        <section className="pickup-faq" aria-labelledby="pickup-faq-title">
          <h2 id="pickup-faq-title">Частые вопросы о выдаче</h2>
          <details>
            <summary>Сколько хранится заказ?</summary>
            <p>Семь дней с момента поступления. Если не успеваете — позвоните, продлим ещё на три дня.</p>
          </details>
          <details>
            <summary>Можно ли проверить деталь до оплаты?</summary>
            <p>Да. В пункте можно вскрыть упаковку и сверить артикул с заказом.</p>
          </details>
          <details>
            <summary>Что нужно взять с собой?</summary>
            <p>Номер заказа из письма или личного кабинета. Паспорт не обязателен, если заказ оплачен картой.</p>
          </details>
        </section>
      </div>
    </div>
  )
}
