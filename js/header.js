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

cartButton.setAttribute('aria-label', 'Abrir carrito')
cartButton.innerHTML = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <path d="M2 3h3l3 12h11l3-9H6" />
    <circle cx="9" cy="20" r="1.3" />
    <circle cx="18" cy="20" r="1.3" />
  </svg>
`
cartButton.addEventListener('click', openCart)

const userButton = document.querySelector('.site-header__user')

userButton?.addEventListener('click', () => {
  openDialog('Mi cuenta', `
    <p>Vista de demostración del área de usuario.</p>
    <button type="button" data-close autofocus>Cerrar</button>
  `)
})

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
