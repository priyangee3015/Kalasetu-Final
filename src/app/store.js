import { configureStore } from '@reduxjs/toolkit'
import craftsReducer from '../features/crafts/craftsSlice'
import {
  STORAGE_KEY,
  loadMarketplaceState,
  saveMarketplaceState,
} from '../features/crafts/persistence'

export const store = configureStore({
  reducer: {
    marketplace: (state, action) =>
      action.type === 'marketplace/restoreTab'
        ? action.payload
        : craftsReducer(state, action),
  },
  preloadedState: { marketplace: loadMarketplaceState() },
})

// Persist after real actions, never during startup hydration.
let saved = true
export function lastSaveSucceeded() {
  return saved
}
let previous = store.getState().marketplace
store.subscribe(() => {
  const next = store.getState().marketplace
  if (next === previous) return
  previous = next
  const ok = saveMarketplaceState(next)
  if (saved !== ok) {
    saved = ok
    window.dispatchEvent(new Event('kalasetu-save'))
  }
})
// Read the latest snapshot instead of replaying possibly stale event data.
// Keep any unsaved changes when the browser has rejected a local write.
function refreshMarketplace(event) {
  if (!saved) return
  if (
    event.type === 'storage' &&
    event.key !== null &&
    event.key !== STORAGE_KEY
  )
    return
  if (event.type === 'pageshow' && !event.persisted) return
  previous = loadMarketplaceState()
  store.dispatch({ type: 'marketplace/restoreTab', payload: previous })
}
window.addEventListener('storage', refreshMarketplace)
window.addEventListener('pageshow', refreshMarketplace)
