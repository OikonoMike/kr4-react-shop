import { useStore } from '../context/StoreContext.jsx'
import { IconCheck, IconClose } from './icons.jsx'

const TITLES = {
  success: 'Готово',
  info: 'К сведению',
  warning: 'Обратите внимание',
}

export default function Toasts() {
  const { toasts, dismissToast } = useStore()

  return (
    <div className="toasts" role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.tone}`}>
          <span className="toast__icon" aria-hidden="true">
            {toast.tone === 'success' ? <IconCheck width="18" height="18" /> : <span>!</span>}
          </span>
          <span className="toast__text">
            <strong className="visually-hidden">{TITLES[toast.tone] || 'Сообщение'}: </strong>
            {toast.message}
          </span>
          <button type="button" className="toast__close" onClick={() => dismissToast(toast.id)} aria-label="Закрыть уведомление">
            <IconClose width="16" height="16" />
          </button>
        </div>
      ))}
    </div>
  )
}
