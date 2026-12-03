import { cheapestFormatIndex } from './prices.js'

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => entities[character])
}

const pageRoot = new URL('../pages/', import.meta.url)
const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

function albumPageUrl(filename, id, page) {
  const url = new URL(filename, pageRoot)
  const params = new URLSearchParams(location.search)
  for (const key of ['source', 'q', 'artist', 'genre', 'format']) {
    const value = params.get(key)
    if (value) url.searchParams.set(key, value)
  }
  if (id) url.searchParams.set('id', id)
  if (page) url.searchParams.set('page', page)
  return url.href
}

export function catalogPageUrl(page) {
  return albumPageUrl('albums.html', null, page)
}

export function detailUrl(id, page) {
  return albumPageUrl('album-detail.html', id, page)
}

export function editUrl(id, page) {
  return albumPageUrl('album-edit.html', id, page)
}

export function formatPrice(cents) {
  return currency.format(cents / 100)
}

export function minimumPrice(prices) {
  const index = cheapestFormatIndex(prices)
  return index === -1 ? null : formatPrice(prices[index])
}

export function albumCard(album, page) {
  const minPrice = minimumPrice(album.prices)

  return `
    <article class="album-card">
      <a class="album-card__link" href="${escapeHtml(detailUrl(album.id, page))}">
        <div class="album-card__cover">
          ${album.cover_url ? `<img src="${escapeHtml(album.cover_url)}" alt="" loading="lazy">` : 'Sin portada'}
        </div>
        <h3>${escapeHtml(album.title)}</h3>
      </a>
      <p class="album-card__artist">${escapeHtml(album.artist)}</p>
      ${minPrice ? `<p class="album-card__price">Desde ${minPrice}</p>` : ''}
    </article>
  `
}

export function catalogAlbumMeta(genre, year) {
  return `
    <p class="album-card__meta">
      <span>${escapeHtml(genre)}</span>
      ${year == null ? '' : `
        <span class="album-card__year"><span aria-hidden="true">|</span> ${escapeHtml(year)}</span>
      `}
    </p>
  `
}

export function showStatus(message) {
  document.querySelector('#status').textContent = message
}

export function openDialog(title, body) {
  const dialog = document.querySelector('#dialog')
  dialog.innerHTML = `<h2 id="dialog-title">${escapeHtml(title)}</h2>${body}`
  dialog.querySelector('[data-close]').onclick = () => dialog.close()
  if (!dialog.open) dialog.showModal()
  return dialog
}

export function catalogCard(album, page) {
  const minPrice = minimumPrice(album.prices)

  return `
  <article class="album-card">
    <a class="album-card__link" href="${detailUrl(album.id, page)}">
      <div class="album-card__cover">
        ${album.cover_url ? `<img src="${escapeHtml(album.cover_url)}" alt="" loading="lazy">` : 'Sin portada'}
      </div>
      <h2>${escapeHtml(album.title)}</h2>
    </a>
    <p class="album-card__artist">${escapeHtml(album.artist)}</p>
    ${catalogAlbumMeta(album.genre, album.year)}
    ${minPrice ? `<p class="album-card__price">Desde ${minPrice}</p>` : ''}
    <div class="form-actions album-card__actions">
      <a href="${editUrl(album.id, page)}"
        aria-label="Editar ${escapeHtml(album.title)}">Editar</a>
      <button type="button" data-delete="${escapeHtml(album.id)}"
        aria-label="Eliminar ${escapeHtml(album.title)}">Eliminar</button>
    </div>
  </article>
  `
}
