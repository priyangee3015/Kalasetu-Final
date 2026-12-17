import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Layout from '../components/Layout'
import Connect from '../components/Connect'
export default function InterestFormPage() {
  const { id } = useParams(),
    c = useSelector((s) =>
      s.marketplace.crafts.find(
        (x) => x.id === id && x.published && !x.isSample,
      ),
    )
  return (
    <Layout>
      <main id="main-content" className="dashboard container">
        <h1>{c?.title || 'Listing unavailable'}</h1>
        {c && <Connect craftId={id} open />}
      </main>
    </Layout>
  )
}
