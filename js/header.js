import { formats, getAlbum, getCart } from './api.js'
import { escapeHtml, openDialog } from './ui.js'

const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
const header = document.querySelector('#site-header')

if (header) {
  header.innerHTML = `
    <a class="site-header__brand" href="../index.html">Palmeras en la Mancha Records</a>
    <button class="site-header__cart" id="cart-button" type="button"></button>
  `
}

const cartButton = document.querySelector('#cart-button')
cartButton.addEventListener('click', openCart)
refreshCartCount()

export function refreshCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0)
  cartButton.textContent = `Carrito (${count})`
}

function openCart() {
  const items = getCart()
    .map(item => ({ ...item, album: getAlbum(item.albumId) }))
    .filter(item => item.album?.prices[item.formatIndex] != null)

  const total = items.reduce((sum, item) =>
    sum + item.album.prices[item.formatIndex] * item.quantity, 0
  )

  openDialog('Tu carrito', `
    ${items.length ? `
      <ul>
        ${items.map(item => `
          <li>
            ${escapeHtml(item.album.title)} · ${formats[item.formatIndex]}
            · Cantidad: ${escapeHtml(item.quantity)}
          </li>
        `).join('')}
      </ul>
      <p><strong>Total ${currency.format(total / 100)}</strong></p>
    ` : '<p>El carrito está vacío.</p>'}
    <button type="button" data-close autofocus>Cerrar</button>
  `)
}
