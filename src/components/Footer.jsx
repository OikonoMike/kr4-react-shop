import { Link } from 'react-router-dom'
import { BRAND, CATEGORIES } from '../data/catalog.js'
import { useStore } from '../context/StoreContext.jsx'
import { IconPhone } from './icons.jsx'

export default function Footer() {
  const { notify } = useStore()

  const copy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value)
      notify(`${label} скопирован${label === 'Телефон' ? '' : 'ы'}: ${value}`, 'info')
    } catch (error) {
      notify(`${label}: ${value}`, 'info')
    }
  }

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <section className="footer-col" aria-labelledby="footer-catalog">
            <h2 id="footer-catalog">Каталог</h2>
            <ul>
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link to={`/catalog?category=${category.id}`}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="footer-col" aria-labelledby="footer-buyers">
            <h2 id="footer-buyers">Покупателям</h2>
            <ul>
              <li>
                <Link to="/pickup">Пункты выдачи</Link>
              </li>
              <li>
                <Link to="/catalog?promo=1">Акции и скидки</Link>
              </li>
              <li>
                <Link to="/compare">Сравнение товаров</Link>
              </li>
              <li>
                <Link to="/account">Личный кабинет</Link>
              </li>
              <li>
                <Link to="/cart">Корзина</Link>
              </li>
            </ul>
          </section>

          <section className="footer-col" aria-labelledby="footer-company">
            <h2 id="footer-company">Компания</h2>
            <ul>
              <li>
                <Link to="/about">О магазине</Link>
              </li>
              <li>
                <Link to="/about#delivery">Доставка и оплата</Link>
              </li>
              <li>
                <Link to="/about#guarantee">Гарантия и возврат</Link>
              </li>
              <li>
                <Link to="/about#accessibility">Доступность сайта</Link>
              </li>
            </ul>
          </section>

          <section className="footer-col footer-col--contacts" aria-labelledby="footer-contacts">
            <h2 id="footer-contacts">Контакты</h2>
            <address>
              <p className="footer-contact">
                <span className="footer-contact__label">Адрес</span>
                <span>{BRAND.address}</span>
              </p>
              <p className="footer-contact">
                <span className="footer-contact__label">Режим работы</span>
                <span>{BRAND.hours}</span>
              </p>
              <p className="footer-contact">
                <span className="footer-contact__label">Телефон</span>
                <button type="button" className="footer-contact__button" onClick={() => copy(BRAND.phone, 'Телефон')}>
                  <IconPhone width="16" height="16" />
                  {BRAND.phone}
                </button>
              </p>
              <p className="footer-contact">
                <span className="footer-contact__label">Почта</span>
                <button
                  type="button"
                  className="footer-contact__button"
                  onClick={() => copy(BRAND.email, 'Адрес почты')}
                >
                  {BRAND.email}
                </button>
              </p>
            </address>
            <div className="footer-socials">
              <a
                className="social social--tg"
                href="https://t.me/garage_market"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Гараж-Маркет в Telegram"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M21.5 4.3c.3-1.2-.5-1.8-1.5-1.4L3.4 9.6c-1.1.4-1.1 1.1-.2 1.4l4.3 1.3 1.6 5c.2.6.4.7 1 .2l2.4-1.8 4.3 3.2c.8.4 1.3.2 1.5-.7l2.9-13.6ZM9.6 12.1l9-5.6c.4-.2.8-.1.5.2l-7.4 6.7-.7 4-1.4-5.3Z"
                  />
                </svg>
              </a>
              <a
                className="social social--vk"
                href="https://vk.com/garage_market"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Гараж-Маркет во ВКонтакте"
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M13.2 17c-5.1 0-8.4-3.6-8.5-9.5h2.7c.1 4.3 2.1 6.2 3.6 6.6V7.5h2.6v3.8c1.5-.2 3-1.8 3.5-3.8h2.6c-.4 2.4-1.9 4-3 4.7 1.1.6 2.8 2 3.4 4.8h-2.8c-.5-1.7-1.9-3-3.7-3.2V17h-.4Z"
                  />
                </svg>
              </a>
            </div>
          </section>
        </div>

        <div className="footer-bottom">
          <p className="footer-bottom__copyright">
            © 2026 {BRAND.name}. Учебный проект по дисциплине «Фронтенд и бэкенд разработка».
          </p>
          <ul className="footer-bottom__links">
            <li>
              <Link to="/about#privacy">Политика конфиденциальности</Link>
            </li>
            <li>
              <Link to="/about">Реквизиты</Link>
            </li>
          </ul>
          <div className="payments" aria-label="Принимаем к оплате">
            <span>МИР</span>
            <span>VISA</span>
            <span>Mastercard</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
