import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'

import { useSession } from '../context/useSession'
import { work } from '../features/crafts/craftsSlice'

import Layout from '../components/Layout'
export default function Alerts() {
  const { session, role } = useSession(),
    user = { role, id: session.user.id },
    alerts = useSelector((s) => s.marketplace.alerts).filter(
      (n) => n.to === user.id,
    ),
    dispatch = useDispatch(),
    read = (id) => dispatch(work({ event: 'read', user, id }))
  return (
    <Layout>
      <main id="main-content" className="dashboard container ks">
        <h1>Notifications</h1>
        {!alerts.length ? (
          <p>No notifications yet.</p>
        ) : (
          <button className="btn btn-outline" onClick={() => read()}>
            Mark all as read
          </button>
        )}
        {alerts.map((n) => (
          <Link
            className="ks-row"
            key={n.id}
            onClick={() => read(n.id)}
            to={n.project ? '/tracker/' + n.project : '/crafts/' + n.craftId}
          >
            <strong>
              {n.read ? '' : '● New · '}
              {n.text}
            </strong>
            <small>{new Date(n.at).toLocaleString()}</small>
          </Link>
        ))}
      </main>
    </Layout>
  )
}
