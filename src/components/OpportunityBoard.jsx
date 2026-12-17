import { useSelector } from 'react-redux'
import { useSession } from '../context/useSession'
import Connect from './Connect'
import { Link } from 'react-router-dom'
export default function OpportunityBoard() {
  const { session, role } = useSession(),
    { opportunities, interests, profiles } = useSelector((s) => s.marketplace)
  const own = role === 'artisan',
    items = opportunities.filter((o) => !own || o.creatorId === session.user.id)
  return (
    <section className="dash-section" id="board">
      <h2>Opportunity board</h2>
      {!items.length ? (
        <p>No open briefs yet.</p>
      ) : (
        <div className="opportunity-list">
          {items.map((o) => (
            <article key={o.id} className="opportunity-card">
              <span className="status-pill">{o.service}</span>
              <h3>{o.title}</h3>
              <p>
                {[o.creatorName, profiles[o.creatorId]?.location]
                  .filter(Boolean)
                  .join(' · ')}{' '}
                {o.budget != null && ` · ₹${o.budget}`}
              </p>
              <p>{o.requirements}</p>
              {own ? (
                <Link to="/tracker">
                  Proposals:{' '}
                  {interests.filter((i) => i.opportunityId === o.id).length}
                </Link>
              ) : (
                <Connect opportunityId={o.id} />
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
