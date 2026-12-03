import { getAlbum } from './api.js'
import { detailUrl, escapeHtml, minimumPrice } from './ui.js'

const featuredAlbumIds = ['1', '2', '3', '4']
const grid = document.querySelector('#best-sellers-grid')
const albums = featuredAlbumIds.map(getAlbum).filter(Boolean)

if (albums.length) {
  grid.innerHTML = albums.map(album => {
    const minPrice = minimumPrice(album.prices)

    return `
      <article class="album-card">
        <a class="album-card__link" href="${detailUrl(album.id)}">
          <div class="album-card__cover">
            <img src="${escapeHtml(album.cover_url)}" alt="">
          </div>
          <h3>${escapeHtml(album.title)}</h3>
        </a>
        <p class="album-card__artist">${escapeHtml(album.artist)}</p>
        ${minPrice ? `<p class="album-card__price">Desde ${minPrice}</p>` : ''}
      </article>
    `
  }).join('')
} else {
  grid.closest('.best-sellers').hidden = true
}
