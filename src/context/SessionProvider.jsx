import { useEffect, useMemo, useState } from 'react'
import { SessionContext } from './sessionContext'

const SESSION_KEY = 'kalasetu-demo-session'
const validRoles = ['artisan', 'freelancer', 'customer']

function readDemoSession() {
  try {
    const value = JSON.parse(window.localStorage.getItem(SESSION_KEY))
    if (
      value?.user?.name &&
      value?.user?.email &&
      validRoles.includes(value.role)
    ) {
      return {
        ...value,
        user: {
          ...value.user,
          id: value.user.id || value.user.name.trim().toLowerCase(),
        },
      }
    }
  } catch {
    // Storage may be unavailable; the demo still works for the current page session.
  }
  return null
}

function writeDemoSession(value) {
  try {
    if (value) window.localStorage.setItem(SESSION_KEY, JSON.stringify(value))
    else window.localStorage.removeItem(SESSION_KEY)
    return true
  } catch {
    return false
  }
}

export function SessionProvider({ children }) {
  const [session, setSession] = useState(readDemoSession)
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    function refresh(event) {
      if (
        event.type === 'storage' &&
        event.key !== null &&
        event.key !== SESSION_KEY
      )
        return
      if (event.type === 'pageshow' && !event.persisted) return
      const latest = readDemoSession()
      if (
        latest?.user.id !== session?.user.id ||
        latest?.role !== session?.role
      ) {
        // Do not carry a previous account's open forms into another session.
        setRevision((n) => n + 1)
      }
      setSession(latest)
    }
    window.addEventListener('storage', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [session])
  const value = useMemo(
    () => ({
      session,
      isLoggedIn: Boolean(session),
      role: session?.role ?? null,
      signIn(user, role) {
        if (!validRoles.includes(role)) return
        // Stable browser-demo identity lets a user return to their own collaboration posts after signing out.
        const id = `demo-${String(user.email || '')
          .trim()
          .toLowerCase()}`
        const nextSession = { user: { ...user, id }, role }
        if (!writeDemoSession(nextSession)) return false
        setSession(nextSession)
        return true
      },
      signOut() {
        if (!writeDemoSession(null)) {
          window.alert(
            'Browser storage unavailable. Close the tab to protect your session.',
          )
          return
        }
        window.location.replace('/login')
      },
      updateUser(updates) {
        if (!session) return false
        const nextSession = {
          ...session,
          user: { ...session.user, ...updates },
        }
        if (!writeDemoSession(nextSession)) return false
        setSession(nextSession)
        return true
      },
    }),
    [session],
  )

  return (
    <SessionContext.Provider key={revision} value={value}>
      {children}
    </SessionContext.Provider>
  )
}
