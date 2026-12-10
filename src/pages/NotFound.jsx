import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="notfound">
      <div className="shell notfound__inner">
        <p className="notfound__code" aria-hidden="true">
          404
        </p>
        <h1>Страница уехала в сервис</h1>
        <p className="notfound__lead">
          Такого адреса нет — возможно, ссылка устарела или в артикуле опечатка. Начните с каталога: там 18 товаров и
          поиск по всему сайту.
        </p>
        <div className="notfound__actions">
          <Link to="/" className="btn btn--primary">
            На главную
          </Link>
          <Link to="/catalog" className="btn btn--ghost">
            В каталог
          </Link>
        </div>
      </div>
    </div>
  )
}