import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND } from '../data/catalog.js'

const BUYER_LINKS = [
  { to: '/catalog', label: 'Каталог' },
  { to: '/delivery', label: 'Доставка и оплата' },
  { to: '/about', label: 'О нас' },
  { to: '/contacts', label: 'Контакты' },
]

export default function Footer() {
  const [copied, setCopied] = useState('')

  const copy = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value)
    } catch (error) {
      /* буфер может быть недоступен */
    }
    setCopied(key)
    window.setTimeout(() => setCopied(''), 1600)
  }
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="logo" to="/">
              <span className="logo__mark" aria-hidden="true">
                <span>Г</span>
              </span>
              <span className="logo__text">
                <strong>ГАРАЖ</strong>
                <span>маркет</span>
              </span>
              <span className="visually-hidden">— на главную</span>
            </Link>
            <p>
              Маркетплейс автозапчастей: тормоза, фильтры, масла, электрика и подвеска. Доставка в пункт выдачи на
              проспекте Вернадского и проверка детали до оплаты.
            </p>
          </div>

          <section className="footer-col" aria-labelledby="footer-buyers">
            <h2 id="footer-buyers">Покупателям</h2>
            <ul>
              {BUYER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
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
                <span className="footer-contact__label">Телефон</span>
                <button type="button" className="footer-contact__link" onClick={() => copy(BRAND.phone, 'phone')}>
                  {BRAND.phone}
                </button>
                {copied === 'phone' ? <span className="copy-hint">Скопировано</span> : null}
              </p>
              <p className="footer-contact">
                <span className="footer-contact__label">Время работы</span>
                <span>{BRAND.hours}</span>
              </p>
              <p className="footer-contact">
                <span className="footer-contact__label">Почта</span>
                <button type="button" className="footer-contact__link" onClick={() => copy(BRAND.email, 'email')}>
                  {BRAND.email}
                </button>
                {copied === 'email' ? <span className="copy-hint">Скопировано</span> : null}
              </p>
            </address>
            <div className="footer-socials">
              <button type="button" className="social-pill" aria-label="Гараж-Маркет в Telegram">
                Telegram
              </button>
              <button type="button" className="social-pill" aria-label="Гараж-Маркет во ВКонтакте">
                ВКонтакте
              </button>
            </div>
          </section>
        </div>

        <div className="footer-bottom">
          <p className="footer-bottom__copyright">
            © 2026 {BRAND.name}. Все права защищены. Учебный проект.
          </p>
        </div>
      </div>
    </footer>
  )
}
