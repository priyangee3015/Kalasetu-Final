import { useState } from 'react'
import { languages } from '../languages'
const hostedDemo =
  typeof window !== 'undefined' &&
  window.location.hostname.endsWith('.vercel.app')
async function request(data) {
  let response
  try {
    response = await fetch('/api/story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  } catch {
    throw new Error('Cannot reach Kalasetu. Check that the server is running.')
  }
  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const messages = {
      missing:
        'Story service is not configured. Set GEMINI_API_KEY in .env and restart the server.',
      quota:
        'Gemini quota or rate limit reached. Check your quota or try later.',
      limit: 'Too many requests. Wait one minute before trying again.',
      credentials:
        'Gemini rejected the request. Check API key access and model settings.',
      model: 'Gemini model unavailable. Check GEMINI_MODEL in .env.',
      invalid: 'Check the language and story length (up to 6,000 characters).',
      network: 'Cannot connect to Gemini. Check the internet connection.',
      timeout: 'Gemini timed out. Please try again.',
    }
    throw new Error(
      messages[result?.error] || 'Story service unavailable. Please try again.',
    )
  }
  const text = result?.text
  if (typeof text !== 'string' || !text.trim())
    throw new Error('Empty response. Try again.')
  return text
}
function Language({ value, onChange, disabled }) {
  return (
    <label>
      Language
      <select
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {languages.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>
    </label>
  )
}
export function Editor({ form, setForm }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [draft, setDraft] = useState('')
  function change(k, v) {
    setDraft('')
    setForm((f) => ({ ...f, [k]: v }))
  }
  async function improve() {
    setBusy(true)
    setError('')
    try {
      setDraft(
        await request({
          action: 'enhance',
          story: form.story,
          language: form.language || 'English',
          context: [
            form.title,
            form.region,
            form.material,
            form.tradition,
            form.storyTitle,
          ]
            .join(' · ')
            .slice(0, 3000),
        }),
      )
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="ks">
      <h2>Tell your craft story</h2>
      <p>
        Optional · Share your techniques, traditions or a family memory. Save
        without AI, or send the story and craft details to Gemini for editing.
      </p>
      <label>
        Story title
        <input
          maxLength={150}
          value={form.storyTitle || ''}
          onChange={(e) => change('storyTitle', e.target.value)}
        />
      </label>
      <Language
        disabled={busy}
        value={form.language || 'English'}
        onChange={(v) => change('language', v)}
      />
      <label>
        Techniques & cultural significance
        <textarea
          value={form.tradition || ''}
          maxLength={1500}
          onChange={(e) => change('tradition', e.target.value)}
        />
      </label>
      <label>
        Story
        <textarea
          rows="6"
          name="story"
          disabled={busy}
          maxLength={6000}
          value={form.story || ''}
          onChange={(e) => change('story', e.target.value)}
        />
      </label>
      {hostedDemo ? (
        <p className="muted">
          Write and save your own story. AI editing is off in the public demo.
        </p>
      ) : (
        <button
          type="button"
          className="btn btn-outline"
          disabled={busy || !form.story?.trim()}
          onClick={improve}
        >
          {busy ? 'Editing…' : 'Improve my story'}
        </button>
      )}
      {error && <p role="alert">{error} Your text is intact.</p>}
      {draft && (
        <>
          <label>
            Suggested title & story · Check facts and cultural details before
            accepting.
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              setForm((f) => ({
                ...f,
                original: f.original || f.story,
                story: draft,
              }))
              setDraft('')
            }}
          >
            Use suggestion
          </button>
        </>
      )}
      {form.original && (
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => change('story', form.original)}
        >
          Restore original
        </button>
      )}
    </section>
  )
}
export function Story({ craft }) {
  const [language, set] = useState('Hindi'),
    [translation, show] = useState(''),
    [error, fail] = useState(''),
    [busy, wait] = useState(false)
  const story = craft.story || craft.fullDescription || craft.description
  async function translate() {
    wait(true)
    fail('')
    try {
      show(await request({ story, action: 'translate', language }))
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <section className="ks">
      <h2>{craft.storyTitle || 'The craft story'}</h2>
      <p className="ks-story">{translation || story}</p>
      {!hostedDemo && (
        <>
          <Language
            value={language}
            disabled={busy}
            onChange={(v) => {
              set(v)
              show('')
              fail('')
            }}
          />
          <div className="actions-row">
            <button
              className="btn btn-outline"
              disabled={busy}
              onClick={translate}
            >
              {busy ? 'Translating…' : 'Translate story'}
            </button>
            {translation && (
              <button className="btn btn-outline" onClick={() => show('')}>
                View original
              </button>
            )}
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
