import { sampleAlbums } from '../js/album-data.js'

const apiUrl = new URL(process.argv[2] || 'http://127.0.0.1:8000')
const formatNames = ['Vinyl', 'CD', 'Digital']

const normalize = text => text.trim().toLowerCase()
const albumKey = (title, artistId) => JSON.stringify([normalize(title), artistId])

async function request(path, payload) {
  const options = { signal: AbortSignal.timeout(10000) }
  if (payload) {
    options.method = 'POST'
    options.headers = { 'Content-Type': 'application/json' }
    options.body = JSON.stringify(payload)
  }

  const response = await fetch(new URL(path, apiUrl), options)
  if (!response.ok) {
    throw new Error(`${options.method || 'GET'} ${path}: ${response.status} ${await response.text()}`)
  }
  return response.json()
}

async function getIds(path, field, names) {
  const records = await request(path)
  const ids = new Map(records.map(record => [normalize(record[field]), record.id]))

  for (const name of names) {
    const key = normalize(name)
    if (!ids.has(key)) {
      const record = await request(path, { [field]: name })
      ids.set(key, record.id)
    }
  }
  return ids
}

async function getExistingAlbumKeys() {
  const keys = new Set()
  let skip = 0

  while (true) {
    const { items, total } = await request(`/albums?skip=${skip}&limit=100`)
    for (const album of items) keys.add(albumKey(album.title, album.artist_id))
    skip += items.length
    if (skip >= total || !items.length) return keys
  }
}

async function importAlbums() {
  const artists = await getIds('/artists', 'name', sampleAlbums.map(album => album.artist))
  const genres = await getIds('/genres', 'type', sampleAlbums.map(album => album.genre))
  const formats = await getIds('/formats', 'name', formatNames)
  const existing = await getExistingAlbumKeys()
  let created = 0

  for (const album of sampleAlbums) {
    const artistId = artists.get(normalize(album.artist))
    const key = albumKey(album.title, artistId)
    if (existing.has(key)) continue

    await request('/albums', {
      title: album.title,
      artist_id: artistId,
      genre_id: genres.get(normalize(album.genre)),
      release_year: album.year,
      cover_url: album.cover_url,
      songs: album.tracks,
      formats: album.prices.flatMap((cents, index) => cents === null ? [] : [{
        format_id: formats.get(normalize(formatNames[index])),
        price: (cents / 100).toFixed(2),
      }]),
    })
    existing.add(key)
    created += 1
  }

  console.log(`Imported: ${created}. Already present: ${sampleAlbums.length - created}.`)
}

try {
  await importAlbums()
} catch (error) {
  console.error(`Album import failed: ${error.message}`)
  process.exitCode = 1
}
