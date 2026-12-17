import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import CraftCards from '../components/CraftCards'
import Layout from '../components/Layout'
import { removeFavorite, selectFavorites } from '../features/crafts/craftsSlice'
import { useSession } from '../context/useSession'

export default function FavoritesPage() {
  const { session } = useSession()
  const userId = session?.user.id || 'guest'
  const favorites = useSelector(state => selectFavorites(state, userId))
  const dispatch = useDispatch()

  return (
    <Layout>
      <main id="main-content" className="dashboard">
        <div className="container">
          <p className="back"><Link to="/discover">← Back to discovery</Link></p>
          <h1>Your favourite crafts</h1>
          <p className="muted dash-intro">Your saved crafts are stored in this browser.</p>
          <CraftCards
            crafts={favorites}
            clickable
            emptyMessage="You have not saved any crafts yet. Browse the listings and choose Save on a craft you like."
            actions={craft => <button className="btn btn-outline" type="button" onClick={() => dispatch(removeFavorite({ craftId: craft.id, userId }))}>Remove from favourites</button>}
          />
          {favorites.length === 0 && <Link className="btn btn-primary" to="/discover">Browse crafts</Link>}
        </div>
      </main>
    </Layout>
  )
}
