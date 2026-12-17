import { useSyncExternalStore } from 'react'
import { lastSaveSucceeded } from '../app/store'
import Footer from './Footer'
import Navbar from './Navbar'

function subscribe(fn) {
  window.addEventListener('kalasetu-save', fn)
  return () => window.removeEventListener('kalasetu-save', fn)
}
export default function Layout({ children }) {
  const saved = useSyncExternalStore(subscribe, lastSaveSucceeded)
  return (
    <>
      <Navbar />
      {!saved && (
        <p className="container field-error" role="alert">
          Storage unavailable or full. Changes are only in this tab. Keep it
          open and copy your work before leaving.
        </p>
      )}
      {children}
      <Footer />
    </>
  )
}
