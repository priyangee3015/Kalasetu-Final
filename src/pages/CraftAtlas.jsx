import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

function validCraft(item) {
  return (
    item &&
    ['id', 'title', 'category', 'region', 'material'].every(
      (key) => typeof item[key] === 'string' && item[key].trim(),
    )
  )
}

function AtlasResults({ query }) {
  const [state, setState] = useState({ loading: true })
  const [attempt, setAttempt] = useState(0)
  const load = useCallback(
    async (signal) => {
      try {
        const params = new URLSearchParams({ q: query })
        const response = await fetch('/api/crafts?' + params, { signal })
        if (!response.ok) throw new Error('Request failed')
        const items = await response.json()
        if (!Array.isArray(items) || !items.every(validCraft))
          throw new Error('Invalid catalogue')
        return { items }
      } catch {
        return { error: true }
      }
    },
    [query],
  )

  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => {
      controller.abort()
      setState({ error: true })
    }, 12000)
    load(controller.signal).then(result => {
      clearTimeout(timeout)
      if (!controller.signal.aborted) setState(result)
    })
    return () => {
      clearTimeout(timeout)
      controller.abort()
    }
  }, [load, attempt])

  if (state.loading) return <p role="status">Loading crafts…</p>
  if (state.error)
    return (
      <div role="alert">
        Could not load the atlas.{' '}
        <button
          className="btn btn-outline"
          onClick={() => {
            setState({ loading: true })
            setAttempt((n) => n + 1)
          }}
        >
          Retry
        </button>
      </div>
    )
  if (!state.items.length) return <p role="status">No crafts found.</p>
  return (
    <>
      <p role="status">
        {state.items.length} {state.items.length === 1 ? 'craft' : 'crafts'}
        {query && ` matching “${query}”`}
      </p>
      <ul className="atlas-results">
        {state.items.map((item) => (
          <li key={item.id}>
            <Link to={'/crafts/' + encodeURIComponent(item.id)}>
              <small>
                {item.region} · {item.category}
              </small>
              <strong>{item.title}</strong>
              <span>{item.material}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

export default function CraftAtlas() {
  const [params, setParams] = useSearchParams()
  const query = (params.get('q') || '').slice(0, 80).trim()
  const input = useRef(null)
  useEffect(() => {
    input.current.value = query
  }, [query])
  function search(value) {
    input.current.value = value
    setParams(value ? { q: value } : {})
  }
  return (
    <section className="atlas" aria-label="Craft atlas">
      <h2>Explore by region and material</h2>
      <p>
        Search the example collection. For crafts saved in this browser, choose
        All listings.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          search(input.current.value.trim())
        }}
      >
        <label>
          Search the atlas
          <input
            ref={input}
            type="search"
            maxLength={80}
            placeholder="Try Assam or bamboo"
            defaultValue={query}
          />
        </label>
        <button className="btn btn-primary">Search</button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            search('')
            input.current.focus()
          }}
        >
          Clear search
        </button>
      </form>
      <AtlasResults key={query} query={query} />
    </section>
  )
}