import { useSelector, useDispatch } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { useState } from 'react'
import { useSession } from '../context/useSession'
import { work } from '../features/crafts/craftsSlice'
import {
  participant,
  actions,
  needsNote,
  closed,
  validUrl,
} from '../features/crafts/work'
import Layout from '../components/Layout'
import Review from '../components/FreelancerReviewForm'
const labels = {
  Accepted: 'Accept',
  Rejected: 'Reject',
  Cancelled: 'Cancel project',
  'In Progress': 'Start work',
  'Submitted for Review': 'Submit for review',
  'Revision Requested': 'Request revision',
  Completed: 'Approve and complete',
}
const percent = {
  Pending: 10,
  Accepted: 25,
  'In Progress': 50,
  'Revision Requested': 60,
  'Submitted for Review': 80,
  Completed: 100,
}
const date = (d) => (d ? new Date(d).toLocaleString('en-IN') : 'Not started')
export default function Tracker() {
  const { session, role } = useSession(),
    user = { role, id: session.user.id },
    { id } = useParams(),
    { interests, profiles, reviews } = useSelector((s) => s.marketplace),
    mine = interests.filter((i) => participant(i, user)),
    i = mine.find((x) => x.id === id),
    dispatch = useDispatch(),
    [note, set] = useState('')
  const groups = {
    'Pending invitations & proposals': mine.filter(
      (x) => x.status === 'Pending',
    ),
    'Active collaborations': mine.filter(
      (x) => !closed.includes(x.status) && x.status !== 'Pending',
    ),
    Completed: mine.filter((x) => x.status === 'Completed'),
    'Rejected or cancelled': mine.filter(
      (x) => closed.includes(x.status) && x.status !== 'Completed',
    ),
  }
  function change(event) {
    if (
      ['Rejected', 'Cancelled', 'Completed'].includes(event) &&
      !window.confirm(labels[event] + '?')
    )
      return
    dispatch(work({ event, id, user, message: note.trim() }))
    set('')
  }
  const review = reviews.find((r) => r.project === id)
  return (
    <Layout>
      <main id="main-content" className="dashboard container ks">
        <h1>Collaboration tracker</h1>
        {!id ? (
          Object.entries(groups).map(([name, list]) => (
            <section key={name}>
              <h2>
                {name} · {list.length}
              </h2>
              {!list.length && <p className="muted">Nothing here yet.</p>}
              {list.map((x) => (
                <Link key={x.id} className="ks-row" to={'/tracker/' + x.id}>
                  <strong>{x.title || x.service}</strong>
                  <span>
                    {x.sender === user.id ? 'Sent' : 'Received'} · {x.status} ·{' '}
                    {x.deadline || x.timeline}
                  </span>
                </Link>
              ))}
            </section>
          ))
        ) : (
          <>
            <Link to="/tracker">← All collaborations</Link>
            {!i ? (
              <p>Project unavailable</p>
            ) : (
              <article className="opportunity-card">
                <div className="opportunity-topline">
                  <h2>{i.title || i.service}</h2>
                  <strong data-state={i.status} className="status-pill">
                    {i.status}
                  </strong>
                </div>
                <small>Project {id}</small>
                <p>
                  Artisan: {profiles[i.artisanId]?.name || 'Artisan'} ·
                  Freelancer:{' '}
                  {profiles[i.freelancerId]?.name || i.freelancerName}
                </p>
                <p>
                  {i.service} · {i.description}
                </p>
                <p>{i.message}</p>
                <p>
                  Start: {date(i.started)} · Due:{' '}
                  <span className="ks-date">
                    {i.deadline || i.timeline || 'Not set'}
                  </span>{' '}
                  {i.budget && ` · ₹${i.budget}`}
                </p>
                {(i.portfolio || i.portfolioUrl) &&
                  validUrl(i.portfolio || i.portfolioUrl) && (
                    <a
                      href={i.portfolio || i.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Portfolio
                    </a>
                  )}
                {percent[i.status] && (
                  <progress
                    aria-label="Project progress"
                    max="100"
                    value={percent[i.status]}
                  />
                )}
                <ol className="ks-history">
                  {i.history.map((h, n) => (
                    <li key={n}>
                      <b>{h.status}</b> · {profiles[h.by]?.name} · {date(h.at)}
                      {h.message && <p>{h.message}</p>}
                    </li>
                  ))}
                </ol>
                {actions(i, user).some(needsNote) && (
                  <label>
                    Submission link or revision notes
                    <textarea
                      name="note"
                      value={note}
                      onChange={(e) => set(e.target.value)}
                    />
                  </label>
                )}
                <div className="actions-row">
                  {actions(i, user).map((e, n) => (
                    <button
                      className={n ? 'btn btn-outline' : 'btn btn-primary'}
                      key={e}
                      disabled={needsNote(e) && !note.trim()}
                      onClick={() => change(e)}
                    >
                      {labels[e]}
                    </button>
                  ))}
                </div>
                {review ? (
                  <p>
                    Rated {review.rating}/5 · {review.text}
                  </p>
                ) : (
                  role === 'artisan' &&
                  i.status === 'Completed' && (
                    <Review
                      opportunity={i}
                      freelancer={{ userId: i.freelancerId }}
                      reviewer={session.user}
                    />
                  )
                )}
              </article>
            )}
          </>
        )}
      </main>
    </Layout>
  )
}
