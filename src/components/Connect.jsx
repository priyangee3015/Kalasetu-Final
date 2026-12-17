import { useSelector, useDispatch, useStore } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useSession } from '../context/useSession'
import { work } from '../features/crafts/craftsSlice'
import { closed, validUrl } from '../features/crafts/work'

export default function Connect({
  target,
  craftId,
  opportunityId,
  open = false,
}) {
  const { session, role } = useSession(),
    user = { id: session.user.id, role },
    dispatch = useDispatch(),
    store = useStore(),
    nav = useNavigate(),
    [error, set] = useState('')
  const projects = useSelector((s) => s.marketplace.interests)
  const existing =
    !target &&
    projects.find(
      (i) =>
        i.freelancerId === user.id &&
        !closed.includes(i.status) &&
        (craftId ? i.craftId === craftId : i.opportunityId === opportunityId),
    )
  if (existing)
    return (
      <button
        className="btn btn-outline"
        onClick={() => nav('/tracker/' + existing.id)}
      >
        View proposal
      </button>
    )
  function send(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    if (!validUrl(data.portfolio))
      return set('Use an http or https portfolio link.')
    dispatch(
      work({
        ...data,
        user,
        event: target ? 'invite' : 'proposal',
        target,
        craftId,
        opportunityId,
      }),
    )
    const result = store.getState().marketplace.interests
    if (result === projects)
      return set('Check for a duplicate, blank fields or a past deadline.')
    nav('/tracker/' + result[0].id)
  }
  return (
    <details className="ks" open={open}>
      <summary>{target ? 'Invite to collaborate' : 'Send proposal'}</summary>
      <form onSubmit={send} className="form">
        {target && (
          <label>
            Project title
            <input required name="title" />
          </label>
        )}
        <label>
          {target ? 'Required skills' : 'Proposed service'}
          <input required name="service" />
        </label>
        <label>
          Project description
          <textarea required name="description" />
        </label>
        <label>
          {target ? 'Deadline' : 'Estimated delivery date'}
          <input type="date" name="deadline" required />
        </label>
        <label>
          Budget in ₹ (optional)
          <input name="budget" type="number" min="0" />
        </label>
        {!target && (
          <label>
            Portfolio link (optional)
            <input type="url" name="portfolio" />
          </label>
        )}
        <label>
          Personal message
          <textarea name="message" required />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="btn btn-primary">
          {target ? 'Send invitation' : 'Submit proposal'}
        </button>
      </form>
    </details>
  )
}
