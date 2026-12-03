import { formatLabels, formats } from './prices.js'
import { apiOrigin } from './backend-api.js'
import { isDemo } from './album-source.js'
import { getCartItems, removeCartItem } from './cart.js'
import { escapeHtml, formatPrice, openDialog } from './ui.js'

const homeUrl = new URL('../index.html', import.meta.url)
const catalogUrl = new URL('../pages/albums.html', import.meta.url)
const logoUrl = new URL('../Logotipo retro Palmeras en la Mancha.png', import.meta.url)

if (isDemo) {
  catalogUrl.searchParams.set('source', 'demo')
  homeUrl.searchParams.set('source', 'demo')
}

document.querySelector('.site-header').innerHTML = `
  <a class="site-header__brand" href="${homeUrl}" aria-label="Ir a Inicio">
    <img
      src="${logoUrl}"
      alt="Palmeras en la Mancha Records"
    >
  </a>

  <form class="site-header__search" role="search" action="${catalogUrl}" method="get">
    ${isDemo ? '<input type="hidden" name="source" value="demo">' : ''}
    <input
      id="site-search"
      name="q"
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

    <button class="site-header__cart" id="cart-button" type="button" aria-label="Abrir carrito">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
           stroke-linejoin="round" aria-hidden="true">
        <path d="M2 3h3l3 12h11l3-9H6" />
        <circle cx="9" cy="20" r="1.3" />
        <circle cx="18" cy="20" r="1.3" />
      </svg>
    </button>
  </div>
`

document.querySelector('.site-footer').innerHTML = `
  <section aria-labelledby="contact-title">
    <h2 id="contact-title">Contacto</h2>
    <address>
      <ul>
        <li>Email: hola@palmeras-en-la-mancha.example</li>
        <li>Teléfono: +34 XXX XXX XXX</li>
      </ul>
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

// Reload persisted pages so Back also reflects local catalog and cart changes.
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload()
})

document.querySelector('#cart-button').addEventListener('click', openCart)

const userButton = document.querySelector('.site-header__user')

userButton.addEventListener('click', () => {
  openDialog('Mi cuenta', `
    <p>Vista de demostración del área de usuario.</p>
    <button type="button" data-close autofocus>Cerrar</button>
  `)
})

async function openCart() {
  let items
  try {
    items = await getCartItems()
  } catch {
    openDialog('Tu carrito', '<p>No se pudo cargar el carrito.</p><button type="button" data-close>Cerrar</button>')
    return
  }
  const total = items.reduce((sum, item) =>
    sum + item.album.prices[item.formatIndex] * item.quantity, 0
  )

  const dialog = openDialog('Tu carrito', `
    ${items.length ? `
      <ul>
        ${items.map(item => `
          <li>
            ${escapeHtml(item.album.title)} · ${formatLabels[formats[item.formatIndex]]}
            · ${escapeHtml(item.quantity)} × ${formatPrice(item.album.prices[item.formatIndex])}
            <button class="album-action" type="button" data-remove="${escapeHtml(item.albumId)}"
              data-format="${item.formatIndex}" aria-label="Quitar ${escapeHtml(item.album.title)} en ${formatLabels[formats[item.formatIndex]]}">Quitar</button>
          </li>
        `).join('')}
      </ul>
      <p><strong>Total ${formatPrice(total)}</strong></p>
    ` : '<p>El carrito está vacío.</p>'}
    <p role="alert"></p>
    <button type="button" data-close autofocus>Cerrar</button>
  `)
  dialog.querySelectorAll('[data-remove]').forEach(button => {
    button.onclick = async () => {
      try {
        await removeCartItem(button.dataset.remove, Number(button.dataset.format))
        await openCart()
        dialog.querySelector('[data-remove], [data-close]').focus()
      } catch {
        dialog.querySelector('[role="alert"]').textContent = 'No se pudo actualizar el carrito.'
      }
    }
  })
}

const docsLink = document.querySelector('#swagger-link')
if (docsLink) docsLink.href = apiOrigin + '/docs'
