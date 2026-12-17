import Connect from '../components/Connect'
import FreelancerReviews from '../components/FreelancerReviews'
import FreelancerRatingSummary from '../components/FreelancerRatingSummary'
import { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import Layout from '../components/Layout'
import { selectFreelancers } from '../features/crafts/craftsSlice'
export default function FreelancerDirectoryPage() {
  const people = useSelector(selectFreelancers)
  const [query, setQuery] = useState('')
  const shown = useMemo(
    () =>
      people.filter((p) =>
        `${p.name} ${p.skills || ''} ${p.location || ''}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    [people, query],
  )
  return (
    <Layout>
      <main id="main-content" className="dashboard">
        <div className="container">
          <h1>Discover freelancers</h1>
          <p className="muted">
            Find professionals who have chosen to create a public profile in
            this browser demo.
          </p>
          <label className="discovery-search">
            Search by name, skill, or region
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Design, photography, Mumbai…"
            />
          </label>
          <div className="grid">
            {shown.map((p) => (
              <article className="card" key={p.userId}>
                <h3>{p.name}</h3>
                <p>{p.headline || 'Creative freelancer'}</p>
                <p>{p.skills || 'Skills not added'}</p>
                <span className="card-region">
                  {p.location || 'Location not shared'}
                </span>
                {/^https?:\/\//i.test(p.portfolio) && (
                  <a
                    className="btn btn-outline"
                    href={p.portfolio}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Portfolio
                  </a>
                )}
                <p>{p.experience}</p>
                <FreelancerRatingSummary freelancerId={p.userId} />
                <details>
                  <summary>Reviews</summary>
                  <FreelancerReviews freelancerId={p.userId} />
                </details>
                <Connect target={p.userId} />
              </article>
            ))}
          </div>
          {!shown.length && (
            <div className="empty-state">
              <h3>
                {query.trim()
                  ? 'No freelancers match this search'
                  : 'No public freelancer profiles yet'}
              </h3>
              <p>
                {query.trim()
                  ? 'Try another name, skill or region.'
                  : 'Freelancers can complete their profile to appear here.'}
              </p>
            </div>
          )}
        </div>
      </main>
    </Layout>
  )
}
