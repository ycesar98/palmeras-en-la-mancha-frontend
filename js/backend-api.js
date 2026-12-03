import { formats, formatLabels } from './prices.js'

const localHosts = ['localhost', '127.0.0.1', '[::1]']
export const apiOrigin = localHosts.includes(location.hostname)
  ? 'http://127.0.0.1:8000'
  : location.origin + '/api'
let clientPromise

async function request(method, url, options = {}) {
  clientPromise ??= import('https://cdn.jsdelivr.net/npm/axios@1.22.0/dist/esm/axios.min.js')
    .then(({ default: axios }) => axios.create({ baseURL: apiOrigin, timeout: 10000 }))
  const client = await clientPromise
  const response = await client.request({ method, url, ...options })
  return response.data
}

const normalize = text => text.trim().toLowerCase()
const formatIndex = name => formats.findIndex(key =>
  [key, formatLabels[key]].some(label => normalize(label) === normalize(name))
)

function albumFromApi(data) {
  const prices = formats.map(() => null)
  for (const { format, price } of data.formats) {
    const index = formatIndex(format.name)
    if (index !== -1) prices[index] = Math.round(Number(price) * 100)
  }
  return {
    id: String(data.id), title: data.title, artist: data.artist.name,
    genre: data.genre.type, genreId: data.genre_id, year: data.release_year,
    cover_url: data.cover_url || '', tracks: data.songs, prices,
  }
}

export async function listAlbums(params) {
  const { items, total } = await request('get', '/albums', { params })
  return { items: items.map(albumFromApi), total }
}

export async function getAlbum(id) {
  if (!/^[1-9]\d*$/.test(id || '')) return null
  try {
    return albumFromApi(await request('get', '/albums/' + id))
  } catch (error) {
    if (error.response?.status === 404) return null
    throw error
  }
}

export async function getRecommendations(album) {
  const { items } = await listAlbums({ genre_id: album.genreId, limit: 5 })
  return items.filter(other => other.id !== album.id).slice(0, 4)
}

export async function getLookups() {
  const [artists, genres, editions] = await Promise.all(
    ['/artists', '/genres', '/formats'].map(path => request('get', path))
  )
  return { artists, genres, editions }
}

async function findOrCreate(records, path, key, value) {
  const match = records.find(record => normalize(record[key]) === normalize(value))
  if (match) return match.id
  try {
    return (await request('post', path, { data: { [key]: value } })).id
  } catch (error) {
    if (error.response?.status !== 409) throw error
    const current = await request('get', path)
    const existing = current.find(record => normalize(record[key]) === normalize(value))
    if (!existing) throw error
    return existing.id
  }
}

async function albumPayload(fields) {
  const data = {}
  if ('title' in fields) data.title = fields.title
  if ('year' in fields) data.release_year = fields.year
  if ('cover_url' in fields) data.cover_url = fields.cover_url || null
  if ('tracks' in fields) data.songs = fields.tracks
  if ('artist' in fields || 'genre' in fields || 'prices' in fields) {
    const { artists, genres, editions } = await getLookups()
    if (fields.prices) {
      data.formats = fields.prices.flatMap((cents, index) => {
        if (cents === null) return []
        const edition = editions.find(record => formatIndex(record.name) === index)
        if (!edition) throw new Error('El formato elegido ya no está disponible.')
        return [{ format_id: edition.id, price: (cents / 100).toFixed(2) }]
      })
    }
    if ('artist' in fields) data.artist_id = await findOrCreate(artists, '/artists', 'name', fields.artist)
    if ('genre' in fields) data.genre_id = await findOrCreate(genres, '/genres', 'type', fields.genre)
  }
  return data
}

export async function createAlbum(fields) {
  return albumFromApi(await request('post', '/albums', { data: await albumPayload(fields) }))
}

export async function updateAlbum(id, changes) {
  await request('patch', '/albums/' + encodeURIComponent(id), { data: await albumPayload(changes) })
}

export function deleteAlbum(id) {
  return request('delete', '/albums/' + encodeURIComponent(id))
}
