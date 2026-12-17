import { configureStore } from '@reduxjs/toolkit'
import craftsReducer from '../features/crafts/craftsSlice'
import {
  loadMarketplaceState,
  saveMarketplaceState,
} from '../features/crafts/persistence'

export const store = configureStore({
  reducer: { marketplace: craftsReducer },
  preloadedState: { marketplace: loadMarketplaceState() },
})

// Persist after real actions, never during startup hydration.
let saved = true
export function lastSaveSucceeded() {
  return saved
}
store.subscribe(() => {
  const ok = saveMarketplaceState(store.getState().marketplace)
  if (saved !== ok) {
    saved = ok
    window.dispatchEvent(new Event('kalasetu-save'))
  }
})
