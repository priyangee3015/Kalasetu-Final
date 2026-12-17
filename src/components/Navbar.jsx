import { useSelector } from 'react-redux'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useSession } from '../context/useSession'

export default function Navbar() {
  const { session, role, signOut } = useSession()
  const count = useSelector(
    (s) =>
      s.marketplace.alerts.filter((n) => n.to === session?.user.id && !n.read)
        .length,
  )

  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const handleLogout = () => {
    signOut()
    closeMenu()
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" onClick={closeMenu}>
            <img
              src="/images/kalasetu-logo.png"
              className="brand-logo"
              alt=""
            />
            <span className="brand-name">Kalasetu</span>
          </Link>
          {session && (
            <Link
              className="ks-bell"
              aria-label={`Notifications: ${count} unread`}
              to="/alerts"
            >
              🔔 {count}
            </Link>
          )}
          <button
            className="hamburger"
            type="button"
            aria-label={
              menuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? '×' : '☰'}
          </button>
          <nav
            className={`site-nav${menuOpen ? ' active' : ''}`}
            aria-label="Primary"
          >
            <ul>
              {!session && (
                <>
                  <li>
                    <NavLink end to="/" onClick={closeMenu}>
                      Home
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/discover" onClick={closeMenu}>
                      Discover Crafts
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/about" onClick={closeMenu}>
                      About
                    </NavLink>
                  </li>
                </>
              )}
              {role === 'artisan' && (
                <>
                  <li>
                    <NavLink to="/artisan" onClick={closeMenu}>
                      Artisan Dashboard
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/my-crafts" onClick={closeMenu}>
                      My Crafts
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/freelancers" onClick={closeMenu}>
                      Discover Freelancers
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/requests" onClick={closeMenu}>
                      Collaboration Requests
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/profile" onClick={closeMenu}>
                      My Profile
                    </NavLink>
                  </li>
                </>
              )}
              {role === 'freelancer' && (
                <>
                  <li>
                    <NavLink to="/freelancer" onClick={closeMenu}>
                      Freelancer Dashboard
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/discover" onClick={closeMenu}>
                      Discover Crafts
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/interests" onClick={closeMenu}>
                      My Interests
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/favorites" onClick={closeMenu}>
                      Saved Crafts
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/profile" onClick={closeMenu}>
                      My Profile
                    </NavLink>
                  </li>
                </>
              )}
              {role === 'customer' && (
                <>
                  <li>
                    <NavLink to="/panel" onClick={closeMenu}>
                      My Dashboard
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/discover" onClick={closeMenu}>
                      Discover Crafts
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/favorites" onClick={closeMenu}>
                      Saved Crafts
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/profile" onClick={closeMenu}>
                      My Profile
                    </NavLink>
                  </li>
                </>
              )}
              {session ? (
                <li>
                  <button
                    className="nav-link"
                    type="button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </li>
              ) : (
                <li>
                  <Link to="/login" onClick={closeMenu}>
                    Login
                  </Link>
                </li>
              )}
            </ul>
          </nav>
          {!session && (
            <Link className="btn btn-outline header-join" to="/register">
              Join us
            </Link>
          )}
        </div>
      </header>
    </>
  )
}
