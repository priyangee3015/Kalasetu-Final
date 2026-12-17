import OpportunityBoard from '../components/OpportunityBoard'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Layout from '../components/Layout'
import {
  deleteCraft,
  selectCraftAnalytics,
  selectInterestForArtisan,
  selectOwnedCrafts,
  setPublished,
} from '../features/crafts/craftsSlice'
import { useSession } from '../context/useSession'
export default function ArtisanDashboard() {
  const { session } = useSession()
  const dispatch = useDispatch()
  const crafts = useSelector((state) =>
    selectOwnedCrafts(state, session.user.id),
  )
  const requests = useSelector((state) =>
    selectInterestForArtisan(state, session.user.id),
  )
  const views = useSelector((state) =>
    crafts.reduce((n, c) => n + selectCraftAnalytics(state, c.id).views, 0),
  )
  const accepted = requests.filter((i) =>
    [
      'Accepted',
      'In Progress',
      'Submitted for Review',
      'Revision Requested',
    ].includes(i.status),
  ).length
  return (
    <Layout>
      <main id="main-content" className="dashboard">
        <div className="container">
          <h1>Artisan Dashboard</h1>
          <p className="muted dash-intro">
            Your craft ownership, listing performance, and incoming creative
            collaboration.
          </p>
          <div className="dashboard-metrics">
            <article>
              <strong>{crafts.length}</strong>
              <span>owned listings</span>
            </article>
            <article>
              <strong>
                {crafts.filter((c) => c.published !== false).length}
              </strong>
              <span>published</span>
            </article>
            <article>
              <strong>{views}</strong>
              <span>local-demo views</span>
            </article>
            <article>
              <strong>{requests.length}</strong>
              <span>collaborations</span>
            </article>
            <article>
              <strong>
                {
                  requests.filter(
                    (i) =>
                      i.status === 'Pending' && i.sender !== session.user.id,
                  ).length
                }
              </strong>
              <span>pending requests</span>
            </article>
            <article>
              <strong>{accepted}</strong>
              <span>active collaborations</span>
            </article>
          </div>
          <nav className="dashboard-shortcuts">
            <Link className="btn btn-primary" to="/crafts/new">
              Create craft listing
            </Link>
            <Link className="btn btn-outline" to="/freelancers">
              Discover freelancers
            </Link>
            <Link className="btn btn-outline" to="/tracker">
              Collaboration tracker
            </Link>
            <a className="btn btn-outline" href="#board">
              Opportunity board
            </a>
            <Link className="btn btn-primary" to="/opportunities/new">
              Create opportunity
            </Link>
          </nav>
          <OpportunityBoard />
          <section className="dash-section">
            <h2>My crafts</h2>
            <p className="muted">
              Analytics are local to this browser and aggregate anonymous
              visits.
            </p>
            <div className="opportunity-list">
              {crafts.map((c) => (
                <CraftRow
                  key={c.id}
                  craft={c}
                  userId={session.user.id}
                  dispatch={dispatch}
                />
              ))}
            </div>
            {!crafts.length && (
              <div className="empty-state">
                <h3>Your workshop is ready</h3>
                <p>Create a listing to publish it to freelancers.</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </Layout>
  )
}
function CraftRow({ craft, userId, dispatch }) {
  const a = useSelector((state) => selectCraftAnalytics(state, craft.id))
  return (
    <article className="opportunity-card">
      <div className="opportunity-topline">
        <h3>{craft.title}</h3>
        <span className="status-pill">
          {craft.published === false ? 'Unpublished' : 'Published'}
        </span>
      </div>
      <p className="muted">
        {a.views} views · {a.uniqueViews} unique · {a.interests} interests
      </p>
      <div className="actions-row">
        <Link className="btn btn-outline" to={`/crafts/${craft.id}`}>
          View
        </Link>
        <Link className="btn btn-outline" to={`/crafts/${craft.id}/edit`}>
          Edit
        </Link>
        <button
          className="btn btn-outline"
          onClick={() =>
            dispatch(
              setPublished({
                id: craft.id,
                userId,
                published: craft.published === false,
              }),
            )
          }
        >
          {craft.published === false ? 'Publish' : 'Unpublish'}
        </button>
        <button
          className="btn btn-outline"
          onClick={() => {
            if (window.confirm(`Delete ${craft.title}?`))
              dispatch(deleteCraft({ id: craft.id, userId }))
          }}
        >
          Delete
        </button>
      </div>
    </article>
  )
}
