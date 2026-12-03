import { sampleAlbums } from './album-data.js'

function initialState() {
  try {
    const saved = JSON.parse(localStorage.getItem('palmeras-catalog-demo-v2'))
    if (Array.isArray(saved?.albums) && Array.isArray(saved?.cart)) return saved
  } catch {
    // The catalog is still browsable when browser storage is unavailable.
  }
  return { albums: sampleAlbums, cart: [] }
}

let state = initialState()
const database = await new Promise(resolve => {
  const request = indexedDB.open('palmeras-catalog', 1)
  request.onupgradeneeded = () => {
    request.result.createObjectStore('demo').put(state, 'catalog')
  }
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => resolve(null)
}).catch(() => null)

function transaction(change) {
  return new Promise((resolve, reject) => {
    const tx = database.transaction('demo', change ? 'readwrite' : 'readonly')
    const store = tx.objectStore('demo')
    const read = store.get('catalog')
    let result
    let failure

    read.onsuccess = () => {
      if (!change) return
      try {
        result = change(read.result)
        store.put(read.result, 'catalog')
      } catch (error) {
        failure = error
        tx.abort()
      }
    }
    tx.oncomplete = () => {
      state = read.result
      resolve(result)
    }
    tx.onabort = () => reject(failure || tx.error)
  })
}

export function getState() {
  return state
}

export async function refreshState() {
  if (database) await transaction()
}

export function changeState(change) {
  if (!database) throw new Error('Local storage unavailable.')
  return transaction(change)
}

await refreshState()
