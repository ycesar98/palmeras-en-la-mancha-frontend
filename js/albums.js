import { getAlbum, getAlbums } from './api.js'
import { confirmAlbumDelete } from './album-form.js'
import { detailUrl, escapeHtml, showStatus } from './ui.js'

const catalog = document.querySelector('#catalog')
const pagination = document.querySelector('.catalog-pagination')
const params = new URLSearchParams(location.search)
const pageSize = 16
const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

function renderCatalog() {
  const allAlbums = getAlbums()
  const pageCount = Math.max(1, Math.ceil(allAlbums.length / pageSize))
  const requestedPage = Number(params.get('page'))
  const page = Number.isSafeInteger(requestedPage)
    ? Math.min(Math.max(1, requestedPage), pageCount)
    : 1
  const start = (page - 1) * pageSize
  const albums = allAlbums.slice(start, start + pageSize)

  if (params.has('page') && String(page) !== params.get('page')) {
    if (page === 1) params.delete('page')
    else params.set('page', page)
    history.replaceState(null, '', page === 1 ? './albums.html' : `?page=${page}`)
  }

  pagination.hidden = pageCount === 1
  pagination.innerHTML = Array.from({ length: pageCount }, (_, index) => {
    const number = index + 1
    return `<a href="?page=${number}" aria-label="Página ${number}"${number === page ? ' aria-current="page"' : ''}>${number}</a>`
  }).join('')

  catalog.innerHTML = albums.length
    ? albums.map(album => {
        const prices = album.prices.filter(Number.isFinite)
        const minPrice = prices.length ? currency.format(Math.min(...prices) / 100) : null

        return `
        <article class="album-card">
          <a class="album-card__link" href="${detailUrl(album.id)}">
            <div class="album-card__cover">
              <img src="${escapeHtml(album.cover_url)}" alt="" loading="lazy">
            </div>
            <h2>${escapeHtml(album.title)}</h2>
          </a>
          <p class="album-card__artist">${escapeHtml(album.artist)}</p>
          <p class="album-card__meta">${escapeHtml(album.genre)} · ${escapeHtml(album.year)}</p>
          ${minPrice ? `<p class="album-card__price">Desde ${minPrice}</p>` : ''}
          <div class="form-actions album-card__actions">
            <a href="./album-edit.html?${new URLSearchParams({ id: album.id })}"
              aria-label="Editar ${escapeHtml(album.title)}">Editar</a>
            <button type="button" data-delete="${escapeHtml(album.id)}"
              aria-label="Eliminar ${escapeHtml(album.title)}">Eliminar</button>
          </div>
        </article>
        `
      }).join('')
    : '<p>El catálogo está vacío.</p>'
}

if (params.get('notice') === 'deleted') {
  showStatus('Álbum eliminado.')
  params.delete('notice')
  history.replaceState(null, '', params.size ? `?${params}` : './albums.html')
}

renderCatalog()

catalog.onclick = event => {
  const button = event.target.closest('[data-delete]')
  if (!button) return

  const album = getAlbum(button.dataset.delete)
  if (!album) return

  confirmAlbumDelete(album, () => {
    renderCatalog()
    showStatus('Álbum eliminado.')
    catalog.querySelector('a')?.focus()
  })
}
