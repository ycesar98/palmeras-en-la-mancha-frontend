import * as backend from './backend-api.js'

export const isDemo = new URLSearchParams(location.search).get('source') === 'demo'
export const albumSource = isDemo ? await import('./api.js') : backend

export async function recommendationsFor(album) {
  if (!isDemo) return backend.getRecommendations(album)
  return albumSource.getAlbums().filter(other => other.id !== album.id &&
    other.genre.localeCompare(album.genre, 'es', { sensitivity: 'accent' }) === 0).slice(0, 4)
}
