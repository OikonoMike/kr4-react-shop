import { Link } from 'react-router-dom'
import { BRAND } from '../data/catalog.js'
import { Breadcrumbs } from '../components/ui.jsx'
import { IconCheck, IconShield, IconTruck, IconWrench } from '../components/icons.jsx'
import { formatPrice, discountPercent, stockStatus } from '../lib/format.js'
import { PRODUCTS } from '../data/catalog.js'

const sample = PRODUCTS[0]

const DEMO_ROWS = [
  { field: 'Строка', code: 'sample.name', value: sample.name, type: 'string' },
  { field: 'Длина строки', code: 'sample.name.length', value: `${sample.name.length} символов`, type: 'number' },
  { field: 'Число', code: 'sample.price', value: formatPrice(sample.price), type: 'number' },
  { field: 'Логическое', code: 'sample.stock > 0', value: sample.stock > 0 ? 'true' : 'false', type: 'boolean' },
  {
    field: 'Объект',
    code: 'sample.specs[0]',
    value: `${sample.specs[0].label}: ${sample.specs[0].value}`,
    type: 'object',
  },
  {
    field: 'Арифметика и сравнение',
    code: 'oldPrice - price, price < oldPrice',
    value: `${formatPrice(sample.oldPrice - sample.price)}, ${sample.price < sample.oldPrice}`,
    type: 'number / boolean',
  },
  {
    field: 'Логические операторы',
    code: 'stock > 0 && price < 10000',
    value: String(sample.stock > 0 && sample.price < 10000),
    type: 'boolean',
  },
  { field: 'Функция скидки', code: 'discountPercent()', value: `${discountPercent(sample.price, sample.oldPrice)}%`, type: 'function' },
  { field: 'Функция статуса', code: 'stockStatus()', value: stockStatus(sample.stock).label, type: 'function' },
]

export default function About() {
  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'О магазине' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">О проекте</p>
            <h1>Гараж-Маркет</h1>
            <p className="page__lead">
              Учебный маркетплейс автозапчастей: каталог, корзина, сравнение, избранное, пункты выдачи и оформление
              заказа. Всё работает в браузере, без сервера и без оплаты.
            </p>
          </div>
        </header>

        <div className="about-grid">
          <section className="panel" aria-labelledby="about-story">
            <h2 id="about-story">Что это за сайт</h2>
            <p>
              «Гараж-Маркет» — собирательный образ маркетплейса автозапчастей: восемнадцать демонстрационных товаров,
              шесть категорий и восемь пунктов выдачи в Москве. Покупатель находит деталь по артикулу, сверяет
              совместимость, добавляет в корзину и выбирает, где забрать заказ.
            </p>
            <p>
              Проект сделан на React: страницы собираются из компонентов, состояние корзины и избранного хранится в
              контексте и сохраняется в <code>localStorage</code>. Это позволяет закрыть требования контрольных работ
              №4 и №5 одним приложением.
            </p>
            <ul className="check-list">
              <li>
                <IconCheck width="18" height="18" /> 18 товаров, 6 категорий, 8 ПВЗ
              </li>
              <li>
                <IconCheck width="18" height="18" /> Корзина, избранное, сравнение, поиск, темы, уведомления
              </li>
              <li>
                <IconCheck width="18" height="18" /> Адаптив от 360 до 1440 px, доступность и Lighthouse
              </li>
            </ul>
          </section>

          <section className="panel" aria-labelledby="about-contacts">
            <h2 id="about-contacts">Контакты</h2>
            <address className="contact-list">
              <p>
                <span>Адрес</span>
                <strong>{BRAND.address}</strong>
              </p>
              <p>
                <span>Режим работы</span>
                <strong>{BRAND.hours}</strong>
              </p>
              <p>
                <span>Телефон</span>
                <a href={BRAND.phoneHref}>{BRAND.phone}</a>
              </p>
              <p>
                <span>Почта</span>
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </p>
            </address>
            <Link to="/pickup" className="btn btn--primary btn--sm">
              Пункты выдачи на схеме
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
              <p>Вскрыть упаковку и сверить артикул можно до оплаты в пунктах с отметкой «Примерка».</p>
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
              Возврат оформляется в любом пункте выдачи или через личный кабинет. Деньги возвращаются на карту в течение
              трёх рабочих дней.
            </p>
          </div>
        </section>

        <section className="section section--tight" id="accessibility" aria-labelledby="a11y-title">
          <header className="section__head">
            <div>
              <p className="kicker">Доступность</p>
              <h2 id="a11y-title">Сайт для всех</h2>
            </div>
          </header>
          <div className="panel">
            <p>
              Навигация доступна с клавиатуры: в начале страницы есть ссылка «Перейти к содержимому», у всех
              интерактивных элементов видимый фокус. У изображений товаров — подробные альтернативные описания, у форм —
              связанные подписи и сообщения об ошибках через <code>aria-describedby</code>.
            </p>
            <p>
              Контраст текста проверен для светлой и тёмной темы. Отчёт Lighthouse Accessibility сохранён в папке{' '}
              <code>lighthouse/</code> репозитория.
            </p>
          </div>
        </section>

        <section className="section section--tight" aria-labelledby="js-title">
          <header className="section__head">
            <div>
              <p className="kicker">Практика 14</p>
              <h2 id="js-title">JavaScript: типы, операторы, функции</h2>
            </div>
          </header>
          <p className="muted">
            При загрузке сайта эти же строки выводятся в консоль браузера через <code>console.group</code> и{' '}
            <code>console.table</code> — откройте DevTools на вкладке Console.
          </p>
          <div className="table-wrap">
            <table className="spec-table">
              <caption>Демонстрация типов данных, операторов и функций форматирования</caption>
              <thead>
                <tr>
                  <th scope="col">Что проверяем</th>
                  <th scope="col">Выражение</th>
                  <th scope="col">Результат</th>
                  <th scope="col">Тип</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_ROWS.map((row) => (
                  <tr key={row.code}>
                    <th scope="row">{row.field}</th>
                    <td>
                      <code>{row.code}</code>
                    </td>
                    <td>{row.value}</td>
                    <td>{row.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section section--tight" id="privacy" aria-labelledby="privacy-title">
          <header className="section__head">
            <div>
              <p className="kicker">Документы</p>
              <h2 id="privacy-title">Политика конфиденциальности</h2>
            </div>
          </header>
          <div className="panel">
            <p>
              Сайт не отправляет данные на сервер: корзина, избранное, заказы и отзывы хранятся в{' '}
              <code>localStorage</code> браузера. Очистить их можно в личном кабинете кнопкой «Очистить локальные
              данные».
            </p>
            <p className="muted">
              Проект выполнен в учебных целях: Слепцов Михаил Романович, группа ЭФБО-09-25, дисциплина «Фронтенд и
              бэкенд разработка».
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
