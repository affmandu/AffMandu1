import { Navigate, useLocation } from 'react-router-dom'
import DataState from './DataState.jsx'
import Seo from './Seo.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function ProtectedRoute({ children }) {
  const location = useLocation()
  const { loading, user, isAdmin, signOut } = useAuth()

  if (loading) {
    return (
      <>
        <Seo title="Admin Panel" description="AffMandu admin dashboard." path="/admin" noindex />
        <DataState title="Checking session" message="Validating admin access..." />
      </>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  if (!isAdmin) {
    return (
      <>
        <Seo title="Admin Panel" description="AffMandu admin dashboard." path="/admin" noindex />
        <DataState
          title="Access denied"
          message="Your account is signed in but not listed in public.admin_users."
          actionLabel="Sign out"
          onAction={signOut}
        />
      </>
    )
  }

  return children
}

export default ProtectedRoute
