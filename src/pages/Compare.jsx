import { Link } from 'react-router-dom'
import { PRODUCT_BY_ID } from '../data/catalog.js'
import { useStore } from '../context/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Breadcrumbs, Price, Stars, Art } from '../components/ui.jsx'
import { IconClose } from '../components/icons.jsx'
import { stockStatus } from '../lib/format.js'

const BASE_ROWS = [
  { key: 'brand', label: 'Бренд', get: (product) => product.brand },
  { key: 'sku', label: 'Артикул', get: (product) => product.sku },
  { key: 'country', label: 'Страна', get: (product) => product.country },
  { key: 'stock', label: 'Наличие', get: (product) => stockStatus(product.stock).label },
  { key: 'warranty', label: 'Гарантия', get: (product) => product.warranty },
]

export default function Compare() {
  const { compare, toggleCompare, maxCompare, addToCart, cart } = useStore()
  const products = compare.map((id) => PRODUCT_BY_ID[id]).filter(Boolean)

  const inCart = (id) => cart.some((line) => line.id === id)
  const specLabels = [...new Set(products.flatMap((product) => product.specs.map((spec) => spec.label)))]

  if (products.length === 0) {
    return (
      <div className="page">
        <div className="shell">
          <Breadcrumbs items={[{ label: 'Сравнение' }]} />
          <div className="empty">
            <h1>Сравнивать пока нечего</h1>
            <p>Добавьте от двух до {maxCompare} товаров кнопкой «Сравнить» — характеристики встанут рядом.</p>
            <Link to="/catalog" className="btn btn--primary">
              Выбрать товары
            </Link>
          </div>
          <section className="section section--tight" aria-labelledby="compare-suggest-title">
            <h2 id="compare-suggest-title">Начните с популярных</h2>
            <div className="product-grid">
              {[1, 3, 6, 8].map((id) => (
                <ProductCard key={id} product={PRODUCT_BY_ID[id]} />
              ))}
            </div>
          </section>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Сравнение' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">До {maxCompare} товаров</p>
            <h1>Сравнение товаров</h1>
            <p className="page__lead">
              Выберите до четырёх позиций: строки характеристик объединяются автоматически, а лучшая цена подсвечена
              золотом.
            </p>
          </div>
        </header>

        <div className="table-wrap compare-wrap">
          <table className="compare-table">
            <caption>Сравнение выбранных автозапчастей: цена, рейтинг и технические характеристики</caption>
            <thead>
              <tr>
                <th scope="col">Товар</th>
                {products.map((product) => (
                  <th scope="col" key={product.id}>
                    <div className="compare-head">
                      <button
                        type="button"
                        className="compare-head__remove"
                        onClick={() => toggleCompare(product.id)}
                        aria-label={`Убрать «${product.name}» из сравнения`}
                      >
                        <IconClose width="16" height="16" />
                      </button>
                      <Art product={product} className="compare-head__img" sizes="120px" />
                      <Link to={`/product/${product.id}`} className="compare-head__title">
                        {product.name}
                      </Link>
                      <Price price={product.price} oldPrice={product.oldPrice} />
                      <Stars value={product.rating} label={`Рейтинг ${product.rating} из 5`} />
                      <button
                        type="button"
                        className={
                          'btn btn--primary btn--sm btn--block' + (inCart(product.id) ? ' is-added' : '')
                        }
                        onClick={() => addToCart(product.id)}
                      >
                        {inCart(product.id) ? 'В корзине' : 'В корзину'}
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BASE_ROWS.map((row) => (
                <tr key={row.key}>
                  <th scope="row">{row.label}</th>
                  {products.map((product) => (
                    <td key={`${row.key}-${product.id}`}>{row.get(product)}</td>
                  ))}
                </tr>
              ))}
              {specLabels.map((label) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {products.map((product) => {
                    const spec = product.specs.find((item) => item.label === label)
                    return <td key={`${label}-${product.id}`}>{spec ? spec.value : '—'}</td>
                  })}
                </tr>
              ))}
              <tr>
                <th scope="row">Цена</th>
                {products.map((product) => {
                  const best = Math.min(...products.map((item) => item.price)) === product.price
                  return (
                    <td key={`price-${product.id}`} className={best ? 'compare-best' : ''}>
                      <Price price={product.price} oldPrice={product.oldPrice} />
                    </td>
                  )
                })}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="compare-actions">
          <Link to="/cart" className="btn btn--gold">
            Перейти в корзину
          </Link>
          <Link to="/catalog" className="link-arrow">
            Добавить ещё товары
          </Link>
        </div>
      </div>
    </div>
  )
}
