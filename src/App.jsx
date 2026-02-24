import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Analytics as VercelAnalytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import Layout from './components/Layout.jsx'
import AnalyticsTracker from './components/AnalyticsTracker.jsx'
import DataState from './components/DataState.jsx'
import DirectorySkeleton from './components/DirectorySkeleton.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RouteErrorBoundary from './components/RouteErrorBoundary.jsx'
import { useDirectory } from './context/DirectoryContext.jsx'

const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const CategoriesPage = lazy(() => import('./pages/CategoriesPage.jsx'))
const CategoryPage = lazy(() => import('./pages/CategoryPage.jsx'))
const BrandsPage = lazy(() => import('./pages/BrandsPage.jsx'))
const BrandPage = lazy(() => import('./pages/BrandPage.jsx'))
const ProgramsPage = lazy(() => import('./pages/ProgramsPage.jsx'))
const ProgramPage = lazy(() => import('./pages/ProgramPage.jsx'))
const NetworksPage = lazy(() => import('./pages/NetworksPage.jsx'))
const NetworkPage = lazy(() => import('./pages/NetworkPage.jsx'))
const SearchPage = lazy(() => import('./pages/SearchPage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'))
const SuggestProgramPage = lazy(() => import('./pages/SuggestProgramPage.jsx'))
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage.jsx'))
const TermsAndConditionsPage = lazy(() => import('./pages/TermsAndConditionsPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage.jsx'))
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage.jsx'))

function App() {
  const location = useLocation()
  const { loading, error, refresh } = useDirectory()
  const isAdminRoute = location.pathname.startsWith('/admin')
  const suspenseFallback = isAdminRoute ? (
    <DataState title="Loading page" message="Preparing admin interface..." />
  ) : (
    <DirectorySkeleton />
  )

  if (!isAdminRoute && loading) {
    return (
      <Layout>
        <DirectorySkeleton />
      </Layout>
    )
  }

  if (!isAdminRoute && error) {
    return (
      <Layout>
        <DataState title="Connection error" message={error} actionLabel="Retry" onAction={refresh} />
      </Layout>
    )
  }

  return (
    <Layout>
      <AnalyticsTracker />
      <VercelAnalytics />
      <SpeedInsights />
      <RouteErrorBoundary resetKey={`${location.pathname}${location.search}`}>
        <Suspense fallback={suspenseFallback}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/brand/:slug" element={<BrandPage />} />
            <Route path="/networks" element={<NetworksPage />} />
            <Route path="/network/:slug" element={<NetworkPage />} />
            <Route path="/programs" element={<ProgramsPage />} />
            <Route path="/program/:slug" element={<ProgramPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/suggest-program" element={<SuggestProgramPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditionsPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </Layout>
  )
}

export default App
