import { Link } from 'react-router-dom'
import { BRAND } from '../data/catalog.js'
import { Breadcrumbs } from '../components/ui.jsx'
import { IconCheck, IconShield, IconTruck, IconWrench } from '../components/icons.jsx'
import { formatPrice } from '../lib/format.js'

export default function About() {
  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'О нас' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">О нас</p>
            <h1>Гараж-Маркет</h1>
            <p className="page__lead">
              Маркетплейс автозапчастей для повседневного ремонта и планового обслуживания: тормозная система, фильтры,
              масла, электрика и подвеска с гарантией и доставкой в пункт выдачи.
            </p>
          </div>
        </header>

        <div className="about-grid">
          <section className="panel" aria-labelledby="about-story">
            <h2 id="about-story">Что мы делаем</h2>
            <p>
              «Гараж-Маркет» помогает подобрать деталь без ошибок: в карточке товара указаны артикул, характеристики и
              совместимость с моделями автомобилей. Покупатель находит нужное по артикулу, сверяет данные и добавляет
              товар в корзину.
            </p>
            <p>
              В каталоге 18 товаров в шести категориях, у каждой позиции — официальная гарантия производителя и срок
              возврата. Забрать заказ можно в пункте выдачи на проспекте Вернадского, 78.
            </p>
            <ul className="check-list">
              <li>
                <IconCheck width="18" height="18" /> 18 товаров в шести категориях
              </li>
              <li>
                <IconCheck width="18" height="18" /> Гарантия от 12 до 36 месяцев
              </li>
              <li>
                <IconCheck width="18" height="18" /> Проверка детали до оплаты в пункте выдачи
              </li>
            </ul>
          </section>

          <section className="panel" id="contacts" aria-labelledby="about-contacts">
            <h2 id="about-contacts">Контакты</h2>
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
            <Link to="/pickup" className="btn btn--primary btn--sm">
              Пункт выдачи на схеме
            </Link>
          </section>
        </div>

        <section className="section section--tight" id="delivery" aria-labelledby="delivery-title">
          <header className="section__head">
            <div>
              <p className="kicker">Условия</p>
              <h2 id="delivery-title">Доставка и оплата</h2>
            </div>
          </header>
          <div className="info-grid">
            <article className="info-card">
              <IconTruck width="24" height="24" />
              <h3>В пункт выдачи</h3>
              <p>От одного дня, бесплатно при заказе от {formatPrice(5000)}. Хранение — семь дней.</p>
            </article>
            <article className="info-card">
              <IconTruck width="24" height="24" />
              <h3>Курьером по Москве</h3>
              <p>На следующий день, 490 ₽. Курьер позвонит за час до приезда.</p>
            </article>
            <article className="info-card">
              <IconShield width="24" height="24" />
              <h3>Оплата</h3>
              <p>Картой онлайн (имитация) или при получении. Чек приходит на почту.</p>
            </article>
            <article className="info-card">
              <IconWrench width="24" height="24" />
              <h3>Проверка детали</h3>
              <p>Вскрыть упаковку и сверить артикул можно до оплаты в пункте выдачи.</p>
            </article>
          </div>
        </section>

        <section className="section section--tight" id="guarantee" aria-labelledby="guarantee-title">
          <header className="section__head">
            <div>
              <p className="kicker">Гарантия</p>
              <h2 id="guarantee-title">Возврат и обмен</h2>
            </div>
          </header>
          <div className="panel">
            <p>
              Гарантия производителя — от 12 до 36 месяцев, срок указан в карточке товара. Если деталь не подошла,
              вернуть её можно в течение 14 дней: упаковка должна быть целой, следов установки — нет.
            </p>
            <p className="muted">
              Возврат оформляется в пункте выдачи или через личный кабинет. Деньги возвращаются на карту в течение трёх
              рабочих дней.
            </p>
          </div>
        </section>

        <section className="section section--tight" id="requisites" aria-labelledby="requisites-title">
          <header className="section__head">
            <div>
              <p className="kicker">Документы</p>
              <h2 id="requisites-title">Реквизиты</h2>
            </div>
          </header>
          <div className="panel">
            <p>
              «Гараж-Маркет» — учебный проект по дисциплине «Фронтенд и бэкенд разработка». Слепцов Михаил Романович,
              группа ЭФБО-09-25.
            </p>
            <p className="muted">
              Сайт не собирает персональные данные: корзина, избранное и заказы сохраняются только в браузере
              посетителя.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
