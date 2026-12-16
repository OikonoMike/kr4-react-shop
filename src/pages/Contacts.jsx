import { BRAND, PICKUP_POINTS } from '../data/catalog.js'
import { Breadcrumbs } from '../components/ui.jsx'
import { IconPin } from '../components/icons.jsx'

export default function Contacts() {
  const point = PICKUP_POINTS[0]

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Контакты' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">Связаться с нами</p>
            <h1>Контакты</h1>
            <p className="page__lead">
              Ответим по наличию, совместимости и статусу заказа. Позвоните, напишите на почту или в чат — отвечаем
              ежедневно с 08:00 до 22:00.
            </p>
          </div>
        </header>

        <div className="about-grid">
          <section className="panel" aria-labelledby="contacts-main">
            <h2 id="contacts-main">Магазин и поддержка</h2>
            <address className="contact-list">
              <p>
                <span>Адрес</span>
                <strong>{BRAND.address}</strong>
              </p>
              <p>
                <span>Телефон</span>
                <a href={BRAND.phoneHref}>{BRAND.phone}</a>
              </p>
              <p>
                <span>Время работы</span>
                <strong>{BRAND.hours}</strong>
              </p>
              <p>
                <span>Почта</span>
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </p>
            </address>
            <p className="muted">
              Написать в чат можно кнопкой в правом нижнем углу — это быстрее, чем звонок. Оператор подскажет аналог,
              если нужной детали нет в наличии.
            </p>
          </section>

          <section className="panel" aria-labelledby="contacts-pickup" id="pickup">
            <h2 id="contacts-pickup">Пункт выдачи</h2>
            <p className="pickup-card__address">
              <IconPin width="16" height="16" /> {point.address}
            </p>
            <p className="pickup-card__meta">
              м. {point.metro} · {point.distance} · {point.hours}
            </p>
            <p className="muted">
              Заказы хранятся семь дней. Забрать может другой человек — достаточно назвать номер заказа.
            </p>
          </section>
        </div>

        <section className="panel contacts-map-panel" aria-labelledby="contacts-map-title">
          <h2 id="contacts-map-title">Мы на карте</h2>
          <div className="contacts-map">
            <iframe
              className="pickup-map pickup-map--live"
              title="Яндекс Карта: пункт выдачи Гараж-Маркет, Москва, проспект Вернадского, 78"
              src="https://yandex.ru/map-widget/v1/?text=%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%2C%20%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82%20%D0%92%D0%B5%D1%80%D0%BD%D0%B0%D0%B4%D1%81%D0%BA%D0%BE%D0%B3%D0%BE%2C%2078&z=16"
              loading="lazy"
              allowFullScreen
            />
          </div>
        </section>
      </div>
    </div>
  )
}
