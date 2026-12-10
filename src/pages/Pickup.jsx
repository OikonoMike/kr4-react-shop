import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PICKUP_POINTS } from '../data/catalog.js'
import { Breadcrumbs } from '../components/ui.jsx'
import { IconCheck, IconPin } from '../components/icons.jsx'

const DISTRICTS = ['Все', ...new Set(PICKUP_POINTS.map((point) => point.district))]

const MARKERS = {
  'pvz-1': { left: '58%', top: '62%' },
  'pvz-2': { left: '66%', top: '72%' },
  'pvz-3': { left: '38%', top: '66%' },
  'pvz-4': { left: '26%', top: '58%' },
  'pvz-5': { left: '48%', top: '26%' },
  'pvz-6': { left: '56%', top: '44%' },
  'pvz-7': { left: '54%', top: '18%' },
  'pvz-8': { left: '70%', top: '60%' },
}

export default function Pickup() {
  const [district, setDistrict] = useState('Все')
  const [active, setActive] = useState(PICKUP_POINTS[0].id)

  const list = useMemo(
    () => (district === 'Все' ? PICKUP_POINTS : PICKUP_POINTS.filter((point) => point.district === district)),
    [district],
  )

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Пункты выдачи' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">8 адресов · Москва</p>
            <h1>Пункты выдачи заказов</h1>
            <p className="page__lead">
              Примерьте деталь, проверьте комплектность и оплатите картой на месте. Хранение — 7 дней, в четырёх пунктах
              выдача работает круглосуточно.
            </p>
          </div>
        </header>

        <div className="chips-filter" role="group" aria-label="Фильтр пунктов по округу">
          {DISTRICTS.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip${district === item ? ' is-active' : ''}`}
              aria-pressed={district === item}
              onClick={() => setDistrict(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="pickup-layout">
          <div className="pickup-map-wrap">
            <div className="pickup-map" role="img" aria-label="Схема расположения восьми пунктов выдачи Гараж-Маркета в Москве: центр, юг, юго-запад, запад, север">
              <div className="pickup-map__grid" aria-hidden="true" />
              <svg className="pickup-map__roads" viewBox="0 0 600 480" aria-hidden="true" preserveAspectRatio="none">
                <circle cx="300" cy="240" r="96" fill="none" stroke="#e3b354" strokeOpacity="0.45" strokeWidth="6" />
                <circle cx="300" cy="240" r="152" fill="none" stroke="#e3b354" strokeOpacity="0.18" strokeWidth="4" />
                <path d="M0 300 Q160 260 300 300 T600 280" stroke="#5b636d" strokeWidth="10" fill="none" opacity="0.6" />
                <path d="M300 0 V480" stroke="#5b636d" strokeWidth="8" opacity="0.4" />
                <path d="M60 0 Q140 180 120 480" stroke="#5b636d" strokeWidth="8" opacity="0.35" />
                <path d="M460 0 Q520 200 560 480" stroke="#5b636d" strokeWidth="8" opacity="0.35" />
              </svg>
              {PICKUP_POINTS.map((point, index) => (
                <button
                  key={point.id}
                  type="button"
                  className={`map-pin${active === point.id ? ' is-active' : ''}`}
                  style={MARKERS[point.id]}
                  onClick={() => setActive(point.id)}
                  aria-label={`${point.name}, ${point.metro}, ${point.hours}`}
                  aria-pressed={active === point.id}
                >
                  {index + 1}
                </button>
              ))}
              <span className="pickup-map__legend">Схема условная · центр Москвы в кольце</span>
            </div>
            <p className="pickup-map__hint">
              Нажмите на точку, чтобы подсветить карточку пункта в списке справа.
            </p>
          </div>

          <ul className="pickup-list">
            {list.map((point) => {
              const index = PICKUP_POINTS.findIndex((item) => item.id === point.id) + 1
              return (
                <li
                  key={point.id}
                  className={`pickup-card${active === point.id ? ' is-active' : ''}`}
                  onMouseEnter={() => setActive(point.id)}
                >
                  <div className="pickup-card__head">
                    <span className="pickup-card__num" aria-hidden="true">
                      {index}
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
                  <div className="pickup-card__foot">
                    <span className={`pickup-card__capacity${point.capacity.includes('3') || point.capacity.includes('4') ? ' is-low' : ''}`}>
                      {point.capacity}
                    </span>
                    <Link to="/checkout" className="btn btn--gold btn--sm">
                      Забрать здесь
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <section className="pickup-faq" aria-labelledby="pickup-faq-title">
          <h2 id="pickup-faq-title">Частые вопросы о выдаче</h2>
          <details>
            <summary>Сколько хранится заказ?</summary>
            <p>Семь дней с момента поступления. Если не успеваете — позвоните, продлим ещё на три дня.</p>
          </details>
          <details>
            <summary>Можно ли проверить деталь до оплаты?</summary>
            <p>Да. В пунктах с отметкой «Примерка» можно вскрыть упаковку и сверить артикул с заказом.</p>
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
