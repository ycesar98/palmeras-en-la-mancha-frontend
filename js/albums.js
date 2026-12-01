import { formats, getAlbum, getAlbums, getCart } from './api.js'
import {
  confirmAlbumDelete, detailUrl, escapeHtml, openDialog, showStatus,
} from './album-form.js'

const currency = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
})

export function formatPrice(cents) {
  return currency.format(cents / 100)
}

export function renderCover(album) {
  return `<div class="cover cover-${escapeHtml(album.artwork)}" aria-hidden="true"></div>`
}

export function refreshCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0)
  document.querySelector('#cart-button').textContent = `Cart (${count})`
}

export function setupHeader() {
  const header = document.querySelector('#site-header')
  header.innerHTML = `
    <div class="shell flex flex-wrap items-center justify-between gap-3">
      <a href="./albums.html">Palmeras en la Mancha Records</a>
      <button id="cart-button" type="button"></button>
    </div>
  `

  refreshCartCount()
  document.querySelector('#cart-button').onclick = openCart
}

function openCart() {
  const items = getCart()
    .map(item => ({ ...item, album: getAlbum(item.albumId) }))
    .filter(item => item.album?.prices[item.formatIndex] != null)

  const total = items.reduce((sum, item) =>
    sum + item.album.prices[item.formatIndex] * item.quantity, 0
  )

  openDialog('Your cart', `
    ${items.length ? `
      <ul class="list-disc pl-5">
        ${items.map(item => `
          <li>
            ${escapeHtml(item.album.title)} · ${formats[item.formatIndex]}
            · Qty ${item.quantity}
          </li>
        `).join('')}
      </ul>
      <p><strong>Total ${formatPrice(total)}</strong></p>
    ` : '<p>Your cart is empty.</p>'}
    <button type="button" data-close autofocus>Close</button>
  `)
}

function renderCatalog(catalog) {
  const albums = getAlbums()

  catalog.innerHTML = albums.length
    ? albums.map(album => `
        <article class="card">
          <a href="${detailUrl(album.id)}">
            ${renderCover(album)}
            <h2>${escapeHtml(album.title)}</h2>
          </a>
          <p>${escapeHtml(album.artist)}</p>
          <p>${escapeHtml(album.genre)} · ${album.year}</p>
          <button type="button" class="danger" data-delete="${escapeHtml(album.id)}"
            aria-label="Delete ${escapeHtml(album.title)}">Delete</button>
        </article>
      `).join('')
    : '<p>The catalog is empty.</p>'
}

const catalog = document.querySelector('#catalog')

if (catalog) {
  setupHeader()
  renderCatalog(catalog)

  if (new URLSearchParams(location.search).get('notice') === 'deleted') {
    showStatus('Album deleted.')
    history.replaceState(null, '', './albums.html')
  }

  catalog.onclick = event => {
    const button = event.target.closest('[data-delete]')
    if (!button) return

    const album = getAlbum(button.dataset.delete)
    if (!album) return

    confirmAlbumDelete(album, () => {
      renderCatalog(catalog)
      refreshCartCount()
      showStatus('Album deleted.')
      catalog.querySelector('a')?.focus()
    })
  }
}