import OpportunityBoard from '../components/OpportunityBoard'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Layout from '../components/Layout'
import CraftCards from '../components/CraftCards'
import {
  selectInterestForFreelancer,
  selectPublishedCrafts,
  selectFavorites,
} from '../features/crafts/craftsSlice'
import { useSession } from '../context/useSession'
export default function FreelancerDashboard() {
  const { session } = useSession()
  const crafts = useSelector(selectPublishedCrafts)
  const interests = useSelector((state) =>
    selectInterestForFreelancer(state, session.user.id),
  )
  const favoriteIds = useSelector((state) =>
    selectFavorites(state, session.user.id),
  )
  return (
    <Layout>
      <main id="main-content" className="dashboard">
        <div className="container">
          <h1>Freelancer Dashboard</h1>
          <p className="muted dash-intro">
            Discover artisan projects, offer your services, and track proposals.
          </p>
          <div className="dashboard-metrics">
            <article>
              <strong>{crafts.length}</strong>
              <span>published craft listings</span>
            </article>
            <article>
              <strong>{interests.length}</strong>
              <span>collaborations</span>
            </article>
            <article>
              <strong>
                {
                  interests.filter(
                    (i) =>
                      i.status === 'Pending' && i.sender === session.user.id,
                  ).length
                }
              </strong>
              <span>pending responses</span>
            </article>
            <article>
              <strong>{favoriteIds.length}</strong>
              <span>saved crafts</span>
            </article>
          </div>
          <nav className="dashboard-shortcuts">
            <Link className="btn btn-primary" to="/discover">
              Discover crafts
            </Link>
            <Link className="btn btn-outline" to="/favorites">
              Saved crafts
            </Link>
            <Link className="btn btn-outline" to="/profile">
              Complete profile
            </Link>
            <Link className="btn btn-outline" to="/tracker">
              Collaboration tracker
            </Link>
            <a className="btn btn-outline" href="#board">
              Opportunity board
            </a>
          </nav>
          <OpportunityBoard />
          <section className="dash-section">
            <h2>Recently published crafts</h2>
            <CraftCards
              crafts={[
                ...crafts.filter((c) => !c.isSample).reverse(),
                ...crafts.filter((c) => c.isSample),
              ].slice(0, 3)}
              clickable
              emptyMessage="No published craft listings yet."
            />
          </section>
        </div>
      </main>
    </Layout>
  )
}
