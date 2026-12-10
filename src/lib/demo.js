import { PRODUCTS } from '../data/catalog.js'
import { discountPercent, formatPrice, shortDescription, stockStatus } from './format.js'

export function runConsoleDemo() {
  const product = PRODUCTS[0]
  const item = PRODUCTS[5]

  const title = product.name
  const totalPrice = item.price
  const inStock = product.stock > 0
  const summary = {
    sku: product.sku,
    brand: product.brand,
    price: product.price,
    oldPrice: product.oldPrice,
  }

  const saving = product.oldPrice - product.price
  const percent = discountPercent(product.price, product.oldPrice)
  const freeDelivery = totalPrice >= 5000 || product.price > 8000
  const status = stockStatus(product.stock)
  const short = shortDescription(product.short, 70)
  const hasDiscount = Boolean(product.oldPrice) && product.oldPrice > product.price

  console.groupCollapsed('%cГараж-Маркет · практика 14: типы, операторы, функции', 'color:#e3b354;font-weight:700')
  console.log('Строка:', title, '| длина:', title.length, '| верхний регистр:', title.toUpperCase())
  console.log('Число:', totalPrice, '| тип:', typeof totalPrice)
  console.log('Логическое:', inStock, '| тип:', typeof inStock)
  console.log('Объект товара:', summary)
  console.table(Object.entries(summary).map(([key, value]) => ({ поле: key, значение: value })))

  console.log('Арифметика: скидка', saving, 'руб. =', percent + '%')
  console.log('Сравнение: цена со скидкой ниже старой?', product.price < product.oldPrice)
  console.log('Логика: бесплатная доставка?', freeDelivery, '(заказ ≥ 5000 или цена > 8000)')

  console.log('Функция formatPrice:', formatPrice(product.price), '|', formatPrice(item.price))
  console.log('Функция discountPercent:', percent + '%')
  console.log('Функция stockStatus:', status.label, '—', status.note)
  console.log('Функция shortDescription:', short)
  console.log('Статус скидки:', hasDiscount ? 'акция действует' : 'цена без скидки')

  const card = PRODUCTS.slice(0, 5).map((entry) => ({
    артикул: entry.sku,
    товар: entry.name,
    цена: formatPrice(entry.price),
    скидка: entry.oldPrice ? discountPercent(entry.price, entry.oldPrice) + '%' : '—',
    наличие: stockStatus(entry.stock).label,
  }))
  console.table(card)
  console.groupEnd()

  return {
    title,
    length: title.length,
    upper: title.toUpperCase(),
    price: formatPrice(product.price),
    saving: formatPrice(saving),
    percent,
    freeDelivery,
    status: status.label,
    short,
    rows: card,
  }
}
