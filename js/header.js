import { formats, getAlbum, getCart } from './api.js'
import { escapeHtml, openDialog } from './ui.js'

const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
const homeUrl = new URL('../index.html', import.meta.url)
const catalogUrl = new URL('../pages/albums.html', import.meta.url)
const logoUrl = new URL('../Logotipo retro Palmeras en la Mancha.png', import.meta.url)

document.querySelector('.site-header').innerHTML = `
  <a class="site-header__brand" href="${homeUrl}" aria-label="Ir a Inicio">
    <img
      src="${logoUrl}"
      alt="Palmeras en la Mancha Records"
    >
  </a>

  <form class="site-header__search" role="search">
    <input
      id="site-search"
      name="search"
      type="search"
      placeholder=" "
      aria-label="Buscar por álbum, artista o formato"
    >
    <span class="site-header__search-hint" aria-hidden="true">Álbum, artista o formato</span>
    <button type="submit" aria-label="Buscar">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="1.8"
          stroke-linecap="round" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6" />
        <path d="m15 15 5 5" />
      </svg>
    </button>
  </form>

  <nav class="site-header__nav" aria-label="Navegación principal">
    <a href="${homeUrl}">Inicio</a>
    <a href="${catalogUrl}">Catálogo</a>
    <a href="#contacto">Contacto</a>
  </nav>

  <div class="site-header__actions">
    <button class="site-header__user" type="button" aria-label="Mi cuenta">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="1.8"
           stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    </button>

    <button class="site-header__cart" id="cart-button" type="button">Carrito</button>
  </div>
`

document.querySelector('.site-footer').innerHTML = `
  <section aria-labelledby="contact-title">
    <h2 id="contact-title">Contacto</h2>
    <address>
      <p>Email: hola@palmeras-en-la-mancha.example</p>
      <p>Teléfono: +34 XXX XXX XXX</p>
    </address>
  </section>

  <section aria-labelledby="social-title">
    <h2 id="social-title">Redes sociales</h2>
    <ul>
      <li>Instagram: @palmeras_records_demo</li>
      <li>TikTok: @palmeras_records_demo</li>
      <li>YouTube: Palmeras Records Demo</li>
    </ul>
  </section>

  <p>&copy; 2026 Palmeras en la Mancha Records</p>
`

// Keep the current page and form data until search is implemented.
document.querySelector('.site-header__search').addEventListener('submit', event => {
  event.preventDefault()
})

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

userButton.addEventListener('click', () => {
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
