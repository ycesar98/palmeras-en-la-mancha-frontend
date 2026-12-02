import { getAlbum, getAlbums } from './api.js'
import { confirmAlbumDelete } from './album-form.js'
import { refreshCartCount } from './header.js'
import { detailUrl, escapeHtml, showStatus } from './ui.js'

function renderCatalog(catalog) {
  const albums = getAlbums()

  catalog.innerHTML = albums.length
    ? albums.map(album => `
        <article class="album-card">
          <a href="${detailUrl(album.id)}">
            <div class="album-card__cover cover-${escapeHtml(album.artwork)}" aria-hidden="true"></div>
            <h2>${escapeHtml(album.title)}</h2>
          </a>
          <p>${escapeHtml(album.artist)}</p>
          <p>${escapeHtml(album.genre)} · ${escapeHtml(album.year)}</p>
          <button type="button" data-delete="${escapeHtml(album.id)}"
            aria-label="Eliminar ${escapeHtml(album.title)}">Eliminar</button>
        </article>
      `).join('')
    : '<p>El catálogo está vacío.</p>'
}

const catalog = document.querySelector('#catalog')

renderCatalog(catalog)

if (new URLSearchParams(location.search).get('notice') === 'deleted') {
  showStatus('Álbum eliminado.')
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
    showStatus('Álbum eliminado.')
    catalog.querySelector('a')?.focus()
  })
}
