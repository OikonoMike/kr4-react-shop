import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND } from '../data/catalog.js'
import { IconChat, IconClose } from './icons.jsx'

const QUICK = ['Где мой заказ?', 'Как добраться до ПВЗ?', 'Подобрать запчасть', 'Гарантия и возврат']

const WELCOME = {
  from: 'bot',
  text: `Здравствуйте! Это поддержка «${BRAND.name}». Подскажем по наличию, доставке и пунктам выдачи.`,
}

function reply(text) {
  const value = text.toLowerCase()
  if (value.includes('заказ') || value.includes('статус')) {
    return {
      text: 'Статус заказа виден в личном кабинете: «Собирается» → «Готов к выдаче» → «Выдан». Если заказ уже готов, приходите в выбранный ПВЗ с номером заказа.',
      link: { to: '/account', label: 'Открыть личный кабинет' },
    }
  }
  if (value.includes('пвз') || value.includes('пункт') || value.includes('добраться')) {
    return {
      text: 'Пункт выдачи — Москва, проспект Вернадского, 78. На странице «Пункты выдачи» есть часы работы, свободные места и схема проезда.',
      link: { to: '/pickup', label: 'Показать пункты выдачи' },
    }
  }
  if (value.includes('подобрать') || value.includes('запчаст') || value.includes('деталь')) {
    return {
      text: 'Укажите артикул или модель автомобиля в поиске — подскажем совместимые детали. Если сомневаетесь, начните с категории «Тормозная система» или «Фильтры».',
      link: { to: '/catalog', label: 'Перейти в каталог' },
    }
  }
  if (value.includes('гарант') || value.includes('возврат')) {
    return {
      text: 'Гарантия — от 12 до 36 месяцев в зависимости от товара. Возврат в течение 14 дней, если деталь не устанавливалась и сохранена упаковка.',
      link: { to: '/about#guarantee', label: 'Условия гарантии' },
    }
  }
  if (value.includes('доставк') || value.includes('срок')) {
    return {
      text: 'Самовывоз из пункта на Вернадского бесплатный, от одного дня. Курьером по Москве и МО — 490 ₽, бесплатно от 8 000 ₽.',
      link: { to: '/about#delivery', label: 'Доставка и оплата' },
    }
  }
  return {
    text: `Уточните вопрос или позвоните: ${BRAND.phone}. Оператор отвечает с 08:00 до 22:00.`,
  }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(1)
  const [messages, setMessages] = useState([WELCOME])
  const [draft, setDraft] = useState('')
  const listRef = useRef(null)

  useEffect(() => {
    if (open) setUnread(0)
  }, [open])

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, open])

  const send = (text) => {
    const value = text.trim()
    if (!value) return
    const answer = reply(value)
    setMessages((prev) => [...prev, { from: 'user', text: value }, { from: 'bot', ...answer }])
    setDraft('')
    if (!open) setOpen(true)
  }

  return (
    <>
      <button
        type="button"
        className={`chat-fab${open ? ' is-hidden' : ''}`}
        onClick={() => setOpen(true)}
        aria-label={`Открыть чат поддержки${unread ? `, новых сообщений: ${unread}` : ''}`}
      >
        <IconChat width="24" height="24" />
        {unread > 0 ? <span className="chat-fab__badge">{unread}</span> : null}
        <span className="chat-fab__text">Чат</span>
      </button>

      {open ? (
        <section className="chat" role="dialog" aria-modal="false" aria-label="Чат поддержки">
          <header className="chat__head">
            <div>
              <strong>Поддержка Гараж-Маркета</strong>
              <span className="chat__status">
                <span aria-hidden="true">●</span> онлайн, отвечаем за пару минут
              </span>
            </div>
            <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Свернуть чат">
              <IconClose width="18" height="18" />
            </button>
          </header>

          <div className="chat__log" ref={listRef} aria-live="polite">
            {messages.map((message, index) => (
              <p key={index} className={`chat__msg chat__msg--${message.from}`}>
                {message.text}
                {message.link ? (
                  <Link className="chat__link" to={message.link.to} onClick={() => setOpen(false)}>
                    {message.link.label}
                  </Link>
                ) : null}
              </p>
            ))}
          </div>

          <div className="chat__quick">
            {QUICK.map((item) => (
              <button key={item} type="button" className="chip chip--sm" onClick={() => send(item)}>
                {item}
              </button>
            ))}
          </div>

          <form
            className="chat__form"
            onSubmit={(event) => {
              event.preventDefault()
              send(draft)
            }}
          >
            <label className="visually-hidden" htmlFor="chat-input">
              Сообщение в поддержку
            </label>
            <input
              id="chat-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Напишите сообщение…"
              autoComplete="off"
            />
            <button type="submit" className="btn btn--primary btn--sm" disabled={!draft.trim()}>
              Отправить
            </button>
          </form>
        </section>
      ) : null}
    </>
  )
}
