import { Link } from 'react-router-dom'
import { PICKUP_POINTS } from '../data/catalog.js'
import { Breadcrumbs } from '../components/ui.jsx'
import { IconCheck, IconPin } from '../components/icons.jsx'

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
              Примерьте деталь, проверьте комплектность и оплатите картой на месте. Хранение заказа — 7 дней, выдача
              работает до 22:00.
            </p>
          </div>
        </header>

        <div className="pickup-layout">
          <div className="pickup-map-wrap">
            <div
              className="pickup-map"
              role="img"
              aria-label="Схема расположения пункта выдачи Гараж-Маркета: Москва, проспект Вернадского, 78, рядом с метро Юго-Западная"
            >
              <div className="pickup-map__grid" aria-hidden="true" />
              <svg className="pickup-map__roads" viewBox="0 0 600 480" aria-hidden="true" preserveAspectRatio="none">
                <circle cx="300" cy="240" r="96" fill="none" stroke="#e3b354" strokeOpacity="0.45" strokeWidth="6" />
                <circle cx="300" cy="240" r="152" fill="none" stroke="#e3b354" strokeOpacity="0.18" strokeWidth="4" />
                <path d="M0 300 Q160 260 300 300 T600 280" stroke="#5b636d" strokeWidth="10" fill="none" opacity="0.6" />
                <path d="M300 0 V480" stroke="#5b636d" strokeWidth="8" opacity="0.4" />
                <path d="M60 0 Q140 180 120 480" stroke="#5b636d" strokeWidth="8" opacity="0.35" />
                <path d="M460 0 Q520 200 560 480" stroke="#5b636d" strokeWidth="8" opacity="0.35" />
              </svg>
              <span className="map-pin is-active" style={{ left: '44%', top: '46%' }} aria-hidden="true">
                <IconPin width="16" height="16" />
              </span>
              <span className="pickup-map__legend">Схема условная · проспект Вернадского, 78</span>
            </div>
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
            <div className="chip-row">
              {point.features.map((feature) => (
                <span key={feature} className="chip chip--static chip--sm">
                  <IconCheck width="14" height="14" /> {feature}
                </span>
              ))}
            </div>
            <p className="pickup-card__text">
              Приём заказов из Москвы и регионов, примерочная зона, оплата картой и наличными. Возврат оформляется здесь
              же — деньги приходят на карту в течение трёх рабочих дней.
            </p>
            <div className="pickup-card__foot">
              <span className="pickup-card__capacity">{point.capacity}</span>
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
            <p>Да. В пункте есть примерочная зона: можно вскрыть упаковку и сверить артикул с заказом.</p>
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
