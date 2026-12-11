import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CATEGORIES, CATEGORY_BY_ID, PRODUCTS } from '../data/catalog.js'
import ProductCard from '../components/ProductCard.jsx'
import { Breadcrumbs } from '../components/ui.jsx'

const PAGE_SIZE = 6

const SORTS = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'rating', label: 'По рейтингу' },
]

const BRANDS = [...new Set(PRODUCTS.map((product) => product.brand))].sort()

export default function Catalog() {
  const [params, setParams] = useSearchParams()
  const initialCategory = params.get('category') || 'all'
  const [promoOnly, setPromoOnly] = useState(params.get('promo') === '1')
  const queryParam = params.get('q') || ''

  const [category, setCategory] = useState(initialCategory)
  const [brands, setBrands] = useState([])
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState(params.get('sort') || 'popular')
  const [query, setQuery] = useState(queryParam)
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    setCategory(params.get('category') || 'all')
    setPromoOnly(params.get('promo') === '1')
    setQuery(params.get('q') || '')
    setPage(1)
  }, [params])

  useEffect(() => {
    setPage(1)
  }, [category, brands, priceMin, priceMax, inStock, sort, query])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    let list = PRODUCTS.slice()

    if (category !== 'all') list = list.filter((product) => product.category === category)
    if (brands.length > 0) list = list.filter((product) => brands.includes(product.brand))
    if (promoOnly) list = list.filter((product) => product.oldPrice)
    if (inStock) list = list.filter((product) => product.stock > 0)

    const min = Number(priceMin)
    const max = Number(priceMax)
    if (priceMin && !Number.isNaN(min)) list = list.filter((product) => product.price >= min)
    if (priceMax && !Number.isNaN(max)) list = list.filter((product) => product.price <= max)

    if (term) {
      list = list.filter((product) => {
        const categoryName = CATEGORY_BY_ID[product.category]?.name || ''
        return [product.name, product.brand, product.model, product.sku, categoryName]
          .join(' ')
          .toLowerCase()
          .includes(term)
      })
    }

    const sorters = {
      popular: (a, b) => b.reviews - a.reviews,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
    }
    return list.sort(sorters[sort] || sorters.popular)
  }, [brands, category, inStock, priceMax, priceMin, promoOnly, query, sort])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const chooseCategory = (id) => {
    setCategory(id)
    const next = new URLSearchParams(params)
    if (id === 'all') next.delete('category')
    else next.set('category', id)
    next.delete('promo')
    setParams(next, { replace: true })
  }

  const toggleBrand = (brand) => {
    setBrands((prev) => (prev.includes(brand) ? prev.filter((item) => item !== brand) : [...prev, brand]))
  }

  const reset = () => {
    setCategory('all')
    setBrands([])
    setPriceMin('')
    setPriceMax('')
    setInStock(false)
    setPromoOnly(false)
    setSort('popular')
    setQuery('')
    setParams({}, { replace: true })
  }

  const activeFilters = [
    category !== 'all' ? CATEGORY_BY_ID[category]?.name : null,
    ...brands,
    priceMin ? `от ${priceMin} ₽` : null,
    priceMax ? `до ${priceMax} ₽` : null,
    inStock ? 'в наличии' : null,
    promoOnly ? 'только акции' : null,
    query ? `поиск: ${query}` : null,
  ].filter(Boolean)

  return (
    <div className="page">
      <div className="shell">
        <Breadcrumbs items={[{ label: 'Каталог' }]} />
        <header className="page__head">
          <div>
            <p className="kicker">Автозапчасти · Москва</p>
            <h1>{category === 'all' ? 'Каталог автозапчастей' : CATEGORY_BY_ID[category]?.name}</h1>
            <p className="page__lead">
              {category === 'all'
                ? 'Фильтруйте по категории, бренду и цене. Все товары можно сравнить и добавить в корзину без регистрации.'
                : CATEGORY_BY_ID[category]?.description}
            </p>
          </div>
          <p className="page__count">
            Найдено <strong>{filtered.length}</strong> из {PRODUCTS.length}
          </p>
        </header>

        <div className="catalog-layout">
          <button
            type="button"
            className="filters-toggle"
            aria-expanded={filtersOpen}
            aria-controls="catalog-filters"
            onClick={() => setFiltersOpen((value) => !value)}
          >
            Фильтры
            <span className="filters-toggle__arrow" aria-hidden="true">
              ▼
            </span>
          </button>
          <aside
            className={'filters' + (filtersOpen ? ' is-open' : '')}
            id="catalog-filters"
            aria-labelledby="filters-title"
          >
            <div className="filters__head">
              <h2 id="filters-title">Фильтры</h2>
              <button type="button" className="link-button" onClick={reset}>
                Сбросить
              </button>
            </div>

            <fieldset className="filters__group">
              <legend>Категория</legend>
              <label className="radio">
                <input type="radio" name="category" checked={category === 'all'} onChange={() => chooseCategory('all')} />
                <span>Все категории</span>
              </label>
              {CATEGORIES.map((item) => (
                <label className="radio" key={item.id}>
                  <input
                    type="radio"
                    name="category"
                    checked={category === item.id}
                    onChange={() => chooseCategory(item.id)}
                  />
                  <span>{item.name}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="filters__group">
              <legend>Бренд</legend>
              {BRANDS.map((brand) => (
                <label className="checkbox" key={brand}>
                  <input type="checkbox" checked={brands.includes(brand)} onChange={() => toggleBrand(brand)} />
                  <span>{brand}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="filters__group">
              <legend>Цена, ₽</legend>
              <div className="price-range">
                <label>
                  <span className="visually-hidden">Минимальная цена</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="100"
                    placeholder="от"
                    value={priceMin}
                    onChange={(event) => setPriceMin(event.target.value)}
                  />
                </label>
                <span aria-hidden="true">—</span>
                <label>
                  <span className="visually-hidden">Максимальная цена</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="100"
                    placeholder="до"
                    value={priceMax}
                    onChange={(event) => setPriceMax(event.target.value)}
                  />
                </label>
              </div>
            </fieldset>

            <fieldset className="filters__group">
              <legend>Акции</legend>
              <label className="checkbox">
                <input type="checkbox" checked={promoOnly} onChange={(event) => setPromoOnly(event.target.checked)} />
                <span>Только по акции</span>
              </label>
            </fieldset>

            <fieldset className="filters__group">
              <legend>Наличие</legend>
              <label className="checkbox">
                <input type="checkbox" checked={inStock} onChange={(event) => setInStock(event.target.checked)} />
                <span>Только в наличии</span>
              </label>
            </fieldset>
          </aside>

          <div className="catalog-main">
            <div className="toolbar">
              <div className="toolbar__search">
                <label className="visually-hidden" htmlFor="catalog-search">
                  Поиск внутри каталога
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Поиск по названию, бренду, артикулу"
                />
              </div>
              <div className="toolbar__sort">
                <label htmlFor="sort">Сортировка</label>
                <select id="sort" value={sort} onChange={(event) => setSort(event.target.value)}>
                  {SORTS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeFilters.length > 0 ? (
              <div className="active-filters" aria-live="polite">
                <span>Активные фильтры:</span>
                <ul>
                  {activeFilters.map((filter) => (
                    <li key={filter}>{filter}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {visible.length === 0 ? (
              <div className="empty">
                <h2>Ничего не нашлось</h2>
                <p>Ослабьте фильтры или сбросьте их — в каталоге есть подходящие детали.</p>
                <button type="button" className="btn btn--primary" onClick={reset}>
                  Сбросить фильтры
                </button>
              </div>
            ) : (
              <>
                <h2 className="visually-hidden">Найденные товары</h2>
                <div className="product-grid product-grid--catalog">
                  {visible.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {pages > 1 ? (
                  <nav className="pagination" aria-label="Страницы каталога">
                    <button
                      type="button"
                      className="pagination__arrow"
                      onClick={() => setPage(current - 1)}
                      disabled={current === 1}
                      aria-label="Предыдущая страница"
                    >
                      ←
                    </button>
                    {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
                      <button
                        key={number}
                        type="button"
                        className={`pagination__page${number === current ? ' is-current' : ''}`}
                        onClick={() => setPage(number)}
                        aria-current={number === current ? 'page' : undefined}
                        aria-label={`Страница ${number}`}
                      >
                        {number}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="pagination__arrow"
                      onClick={() => setPage(current + 1)}
                      disabled={current === pages}
                      aria-label="Следующая страница"
                    >
                      →
                    </button>
                  </nav>
                ) : null}
              </>
            )}

            <aside className="catalog-note">
              <h2>Как выбрать деталь</h2>
              <p>
                Сверяйте артикул и год выпуска: в карточке товара указана совместимость с моделями. Если сомневаетесь,
                откройте чат поддержки — подскажем аналог.
              </p>
              <Link to="/compare" className="link-arrow">
                Сравнить выбранные товары
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}
