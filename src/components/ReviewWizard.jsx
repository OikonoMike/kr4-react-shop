import { useEffect, useRef, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { IconClose } from './icons.jsx'

const PROS = ['Качество сборки', 'Цена', 'Быстрая доставка', 'Совпало с описанием', 'Упаковка', 'Точная геометрия']
const CONS = ['Дорого', 'Долгая доставка', 'Нет инструкции', 'Не подошло', 'Царапины на корпусе', 'Упаковка помята']

export default function ReviewWizard({ product, onClose }) {
  const { addReview } = useStore()
  const [step, setStep] = useState(1)
  const [rating, setRating] = useState(0)
  const [pros, setPros] = useState([])
  const [cons, setCons] = useState([])
  const [author, setAuthor] = useState('')
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const dialogRef = useRef(null)

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const toggle = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  }

  const next = () => {
    if (step === 1 && rating === 0) {
      setError('Поставьте оценку от 1 до 5 звёзд')
      return
    }
    if (step === 3) {
      if (text.trim().length > 200) {
        setError('Текст отзыва — не более 200 символов')
        return
      }
      if (author.trim().length < 2) {
        setError('Укажите имя — от 2 символов')
        return
      }
      addReview({
        productId: product.id,
        author: author.trim(),
        rating,
        text: text.trim(),
        pros: pros.join(', '),
        cons: cons.join(', '),
      })
      onClose()
      return
    }
    setError('')
    setStep((prev) => prev + 1)
  }

  return (
    <div className="modal" role="presentation">
      <button type="button" className="modal__scrim" aria-label="Закрыть мастер отзывов" onClick={onClose} />
      <section
        className="modal__panel review-wizard"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-title"
        tabIndex={-1}
        ref={dialogRef}
      >
        <header className="modal__head">
          <div>
            <p className="modal__kicker">Мастер отзывов · шаг {step} из 3</p>
            <h2 id="review-title">Отзыв о «{product.name}»</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <IconClose />
          </button>
        </header>

        <div className="wizard-progress" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow={step} aria-label="Прогресс мастера отзывов">
          <span style={{ width: `${(step / 3) * 100}%` }} />
        </div>

        {step === 1 ? (
          <div className="wizard-step">
            <h3>Насколько товар оправдал ожидания?</h3>
            <div className="rating-input" role="radiogroup" aria-label="Оценка товара">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  className={`rating-input__star${value <= rating ? ' is-on' : ''}`}
                  onClick={() => {
                    setRating(value)
                    setError('')
                  }}
                  aria-label={`${value} из 5`}
                >
                  ★
                </button>
              ))}
            </div>
            <p className="wizard-hint">
              {rating === 0
                ? 'Выберите оценку — это займёт секунду.'
                : ['', 'Плохо', 'Так себе', 'Нормально', 'Хорошо', 'Отлично'][rating]}
            </p>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="wizard-step">
            <h3>Что понравилось и что не очень?</h3>
            <div className="wizard-chips">
              <fieldset>
                <legend>Плюсы</legend>
                <div className="chip-row">
                  {PROS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`chip${pros.includes(item) ? ' is-active' : ''}`}
                      aria-pressed={pros.includes(item)}
                      onClick={() => toggle(pros, setPros, item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>Минусы</legend>
                <div className="chip-row">
                  {CONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`chip chip--muted${cons.includes(item) ? ' is-active' : ''}`}
                      aria-pressed={cons.includes(item)}
                      onClick={() => toggle(cons, setCons, item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <p className="wizard-hint">Можно пропустить — этот шаг необязательный.</p>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="wizard-step">
            <h3>Расскажите об опыте</h3>
            <div className="field">
              <label htmlFor="review-author">Имя</label>
              <input
                id="review-author"
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                placeholder="Как вас подписать"
                autoComplete="name"
              />
            </div>
            <div className="field">
              <label htmlFor="review-text">Текст отзыва (необязательно)</label>
              <textarea
                id="review-text"
                rows="5"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Как деталь встала, как ведёт себя в работе, что понравилось…"
                maxLength={200}
                aria-describedby="review-counter"
              />
              <p id="review-counter" className="field__hint">
                {text.length} / 200 символов
              </p>
            </div>
          </div>
        ) : null}

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <footer className="modal__foot">
          <button type="button" className="btn btn--ghost" onClick={step === 1 ? onClose : () => setStep((prev) => prev - 1)}>
            {step === 1 ? 'Отмена' : 'Назад'}
          </button>
          <button type="button" className="btn btn--primary" onClick={next}>
            {step === 3 ? 'Опубликовать отзыв' : 'Далее'}
          </button>
        </footer>
      </section>
    </div>
  )
}
