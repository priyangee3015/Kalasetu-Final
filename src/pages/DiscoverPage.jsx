import { NavLink, Outlet } from 'react-router-dom'
import Layout from '../components/Layout'

export default function DiscoverPage() {
  return (
    <Layout>
      <main id="main-content" className="dashboard">
        <div className="container">
          <h1>Discover handmade crafts</h1>
          <p className="muted dash-intro">
            Browse listings or explore example crafts from across India.
          </p>
          <nav className="atlas-nav" aria-label="Collection views">
            <NavLink end to="/discover">
              All listings
            </NavLink>
            <NavLink to="/discover/atlas">Craft atlas</NavLink>
            <NavLink to="/favorites">Saved favourites</NavLink>
          </nav>
          <Outlet />
          <section className="dash-section">
            <h2>Discover a location</h2>
            <p className="muted">
              Browse by region, or use the optional location feature on the{' '}
              <NavLink to="/">home page</NavLink>. The location feature centers
              an external map; it does not filter by distance.
            </p>
          </section>
        </div>
      </main>
    </Layout>
  )
}
