import { Story } from '../components/Story'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Layout from '../components/Layout'
import {
  work,
  recordView,
  selectCraftById,
  selectIsFavorite,
  toggleFavorite,
} from '../features/crafts/craftsSlice'
import { useSession } from '../context/useSession'
import { useState, useEffect } from 'react'

export default function CraftDetailsPage() {
  const { id } = useParams()
  const item = useSelector((state) => selectCraftById(state, id))
  const [sent, setSent] = useState(null)
  const profile = useSelector((s) => s.marketplace.profiles[item?.ownerId])
  const { session, role } = useSession()
  const userId = session?.user.id || 'guest'
  const craft = item?.published || item?.ownerId === userId ? item : null
  const favorite = useSelector((state) => selectIsFavorite(state, id, userId))
  const dispatch = useDispatch()
  const navigate = useNavigate()
  useEffect(() => {
    if (craft) {
      const visitKey = `kalasetu-view-${userId}-${id}`
      if (!sessionStorage.getItem(visitKey)) {
        sessionStorage.setItem(visitKey, '1')
        dispatch(
          recordView({
            craftId: id,
            visitorId: userId,
            visitKey: `${userId}:${id}`,
          }),
        )
      }
    }
  }, [craft, dispatch, id, userId])

  if (!craft) {
    return (
      <Layout>
        <main id="main-content" className="page-auth">
          <div className="container container--narrow">
            <h1>Craft listing not found</h1>
            <p className="muted">
              This craft may have been removed, or the listing ID is invalid.
            </p>
            <Link className="btn btn-primary" to="/discover">
              Back to craft discovery
            </Link>
          </div>
        </main>
      </Layout>
    )
  }

  return (
    <Layout>
      <main id="main-content" className="craft-details-page">
        <div className="container">
          <p className="back">
            <Link to="/discover">← Back to craft listings</Link>
          </p>
          <article className="craft-details">
            <div className="craft-details-image-wrap">
              <img
                className="craft-details-image"
                src={craft.image || '/images/handloom weavers.jpeg'}
                alt={craft.title}
                onError={(event) => {
                  event.currentTarget.onerror = null
                  event.currentTarget.src = '/images/handloom weavers.jpeg'
                }}
              />
            </div>
            <div className="craft-details-copy">
              {craft.isSample && (
                <span className="demo-tag">Example listing</span>
              )}
              <p className="craft-card-category">{craft.category || 'Craft'}</p>
              <h1>{craft.title}</h1>
              <p className="muted">
                {craft.story
                  ? craft.fullDescription || craft.description
                  : craft.description}
              </p>
              {craft.priceLabel && (
                <p className="detail-price">{craft.priceLabel}</p>
              )}
              <dl className="detail-list">
                {craft.region && (
                  <>
                    <dt>Region</dt>
                    <dd>{craft.region}</dd>
                  </>
                )}
                {craft.material && (
                  <>
                    <dt>Material</dt>
                    <dd>{craft.material}</dd>
                  </>
                )}
              </dl>
              <div className="actions-row">
                <button
                  className="btn btn-primary"
                  type="button"
                  aria-pressed={favorite}
                  onClick={() =>
                    dispatch(toggleFavorite({ craftId: craft.id, userId }))
                  }
                >
                  {favorite
                    ? '♥ Remove from favourites'
                    : '♡ Save to favourites'}
                </button>
                {role === 'freelancer' && !craft.isSample && (
                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={() => navigate(`/crafts/${craft.id}/interest`)}
                  >
                    Express interest
                  </button>
                )}
              </div>
              <p className="demo-note">
                Prices and profiles shown here are examples. This page does not
                record sales, stock status, purchases, or reviews.
              </p>
            </div>
          </article>
          <Story key={id} craft={craft} />
          {role === 'customer' && !craft.isSample && (
            <form
              className="ks"
              onSubmit={(e) => {
                e.preventDefault()
                const message = e.target.elements.question.value.trim()
                if (!message) return
                dispatch(
                  work({
                    user: { id: userId, role },
                    event: 'ask',
                    craftId: id,
                    message,
                  }),
                )
                setSent(id)
                e.target.reset()
              }}
            >
              <label>
                Ask the artisan
                <textarea name="question" required maxLength={500} />
              </label>
              <button className="btn btn-primary">Send enquiry</button>
              {sent === id && <p role="status">Enquiry sent</p>}
            </form>
          )}
          <section className="artisan-profile-card">
            {profile && (
              <p>
                {profile.name} · {profile.location} · {profile.bio}
              </p>
            )}
            <h2>Artisan information</h2>
            {craft.artisanName ? (
              <>
                <h3>{craft.artisanName}</h3>
                <p>{craft.artisanSpecialty || 'Artisan craft profile'}</p>
                {craft.artisanLocation && (
                  <p className="muted">{craft.artisanLocation}</p>
                )}
                <p className="muted">
                  {craft.artisanBio ||
                    'No additional artisan information is available.'}
                </p>
                {craft.isSample && (
                  <span className="demo-tag">Example profile</span>
                )}
              </>
            ) : (
              <p className="muted">
                This listing does not include artisan profile details.
              </p>
            )}
          </section>
        </div>
      </main>
    </Layout>
  )
}
