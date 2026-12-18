import { lazy, Suspense } from 'react'

import { Link, Route, Routes } from 'react-router-dom'
import './App.css'
import './studio.css'
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ArtisanDashboard = lazy(() => import('./pages/ArtisanDashboard'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const CraftFormPage = lazy(() => import('./pages/CraftFormPage'))
const FreelancerDashboard = lazy(() => import('./pages/FreelancerDashboard'))
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'))
const CraftDetailsPage = lazy(() => import('./pages/CraftDetailsPage'))
const HomePage = lazy(() => import('./pages/HomePage'))
import Layout from './components/Layout'
const ProfileFormPage = lazy(() => import('./pages/ProfileFormPage'))
const OpportunityFormPage = lazy(() => import('./pages/OpportunityFormPage'))
const UserPanel = lazy(() => import('./pages/UserPanel'))
const CraftAtlas = lazy(() => import('./pages/CraftAtlas'))
const Listings = lazy(() => import('./components/CraftDiscovery'))
const DiscoverPage = lazy(() => import('./pages/DiscoverPage'))
import RequireRole from './components/RequireRole'
const RateFreelancerPage = lazy(() => import('./pages/RateFreelancerPage'))
const InterestFormPage = lazy(() => import('./pages/InterestFormPage'))
const InterestsPage = lazy(() => import('./pages/InterestsPage'))
const RequestsPage = lazy(() => import('./pages/RequestsPage'))
const FreelancerDirectoryPage = lazy(
  () => import('./pages/FreelancerDirectoryPage'),
)

const Alerts = lazy(() => import('./pages/Alerts')),
  Tracker = lazy(() => import('./pages/Tracker'))
function NotFoundPage() {
  return (
    <Layout>
      <main id="main-content" className="page-auth">
        <div className="container container--narrow">
          <h1>Page not found</h1>
          <p className="muted">That Kalasetu page could not be found.</p>
          <Link className="btn btn-primary" to="/">
            Return home
          </Link>
        </div>
      </main>
    </Layout>
  )
}

export default function App() {
  return (
    <Suspense
      fallback={
        <p className="container" role="status">
          Loading Kalasetu…
        </p>
      }
    >
      <Routes>
        <Route
          path="/alerts"
          element={
            <RequireRole>
              <Alerts />
            </RequireRole>
          }
        />
        <Route
          path="/tracker/:id?"
          element={
            <RequireRole role="partners">
              <Tracker />
            </RequireRole>
          }
        />
        <Route path="/" element={<HomePage />} />
        <Route path="/index.html" element={<HomePage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/login.html" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/register.html" element={<AuthPage mode="register" />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about.html" element={<AboutPage />} />
        <Route
          path="/artisan"
          element={
            <RequireRole role="artisan">
              <ArtisanDashboard />
            </RequireRole>
          }
        />
        <Route
          path="/my-crafts"
          element={
            <RequireRole role="artisan">
              <ArtisanDashboard />
            </RequireRole>
          }
        />
        <Route
          path="/freelancers"
          element={
            <RequireRole role="artisan">
              <FreelancerDirectoryPage />
            </RequireRole>
          }
        />
        <Route
          path="/requests"
          element={
            <RequireRole role="artisan">
              <RequestsPage />
            </RequireRole>
          }
        />
        <Route
          path="/artisan_home.html"
          element={
            <RequireRole role="artisan">
              <ArtisanDashboard />
            </RequireRole>
          }
        />
        <Route
          path="/rate-freelancer"
          element={
            <RequireRole role="artisan">
              <RateFreelancerPage />
            </RequireRole>
          }
        />
        <Route
          path="/freelancer"
          element={
            <RequireRole role="freelancer">
              <FreelancerDashboard />
            </RequireRole>
          }
        />
        <Route
          path="/interests"
          element={
            <RequireRole role="freelancer">
              <InterestsPage />
            </RequireRole>
          }
        />
        <Route
          path="/freelancer_home.html"
          element={
            <RequireRole role="freelancer">
              <FreelancerDashboard />
            </RequireRole>
          }
        />
        <Route
          path="/panel"
          element={
            <RequireRole role="customer">
              <UserPanel />
            </RequireRole>
          }
        />
        <Route
          path="/home_user.html"
          element={
            <RequireRole role="customer">
              <UserPanel />
            </RequireRole>
          }
        />
        <Route
          path="/user_panel.html"
          element={
            <RequireRole role="customer">
              <UserPanel />
            </RequireRole>
          }
        />
        <Route path="/discover" element={<DiscoverPage />}>
          <Route index element={<Listings heading="Browse craft listings" description="Use search, category, and sort together to refine the collection." />} />
          <Route path="atlas" element={<CraftAtlas />} />
        </Route>
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/crafts/:id" element={<CraftDetailsPage />} />
        <Route
          path="/crafts/:id/interest"
          element={
            <RequireRole role="freelancer">
              <InterestFormPage />
            </RequireRole>
          }
        />
        <Route
          path="/crafts/new"
          element={
            <RequireRole role="artisan">
              <CraftFormPage />
            </RequireRole>
          }
        />
        <Route
          path="/opportunities/new"
          element={
            <RequireRole role="artisan">
              <OpportunityFormPage />
            </RequireRole>
          }
        />
        <Route
          path="/add_craft.html"
          element={
            <RequireRole role="artisan">
              <CraftFormPage />
            </RequireRole>
          }
        />
        <Route
          path="/crafts/:id/edit"
          element={
            <RequireRole role="artisan">
              <CraftFormPage editing />
            </RequireRole>
          }
        />
        <Route
          path="/edit_craft.html"
          element={
            <RequireRole role="artisan">
              <CraftFormPage editing />
            </RequireRole>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireRole>
              <ProfileFormPage />
            </RequireRole>
          }
        />
        <Route
          path="/edit_profile.html"
          element={
            <RequireRole>
              <ProfileFormPage />
            </RequireRole>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
