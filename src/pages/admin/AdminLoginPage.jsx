import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import DataState from '../../components/DataState.jsx'
import Seo from '../../components/Seo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { validateStrongPassword } from '../../lib/validation.js'

function AdminLoginPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const mode = new URLSearchParams(location.search).get('mode')
  const isRecoveryMode = mode === 'recovery'

  const {
    loading,
    user,
    isAdmin,
    signIn,
    signOut,
    requestPasswordReset,
    updatePassword,
    isSupabaseConfigured,
  } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resetSending, setResetSending] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const redirectTo = location.state?.from || '/admin'

  if (loading) {
    return (
      <>
        <Seo title="Admin Login" description="Admin authentication for AffMandu." path="/admin/login" noindex />
        <DataState title="Loading" message="Checking your auth session." />
      </>
    )
  }

  if (!isSupabaseConfigured) {
    return (
      <>
        <Seo title="Admin Login" description="Admin authentication for AffMandu." path="/admin/login" noindex />
        <DataState
          title="Supabase not configured"
          message="Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY before using admin login."
        />
      </>
    )
  }

  if (user && isAdmin && !isRecoveryMode) {
    return <Navigate to={redirectTo} replace />
  }

  if (user && !isAdmin && !isRecoveryMode) {
    return (
      <>
        <Seo title="Admin Login" description="Admin authentication for AffMandu." path="/admin/login" noindex />
        <DataState
          title="Signed in without admin access"
          message="Your account is valid but not present in public.admin_users."
          actionLabel="Sign out"
          onAction={signOut}
        />
      </>
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.')
      return
    }

    setSubmitting(true)
    setError('')
    setInfo('')

    const { error: authError } = await signIn({ email: email.trim(), password })

    if (authError) {
      setError(authError.message)
      setSubmitting(false)
      return
    }

    setSubmitting(false)
  }

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setError('Enter your email first, then click Forgot password.')
      return
    }

    setResetSending(true)
    setError('')
    setInfo('')

    const { error: resetError } = await requestPasswordReset(email.trim())

    if (resetError) {
      setError(resetError.message)
      setResetSending(false)
      return
    }

    setInfo(`Password reset link sent to ${email.trim()}. Check your inbox.`)
    setResetSending(false)
  }

  const handleRecoverySubmit = async (event) => {
    event.preventDefault()

    if (!newPassword.trim() || !confirmPassword.trim()) {
      setError('Both password fields are required.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    const passwordValidationError = validateStrongPassword(newPassword)
    if (passwordValidationError) {
      setError(passwordValidationError)
      return
    }

    setSubmitting(true)
    setError('')
    setInfo('')

    const { error: updateError } = await updatePassword(newPassword)

    if (updateError) {
      setError(updateError.message)
      setSubmitting(false)
      return
    }

    await signOut()
    setSubmitting(false)
    navigate('/admin/login', { replace: true })
  }

  if (isRecoveryMode) {
    return (
      <div className="container route-page">
        <Seo title="Reset Admin Password" description="Set a new admin password for AffMandu." path="/admin/login" noindex />
        <section className="admin-auth-card reveal" style={{ '--delay': '0.04s' }}>
          <p className="route-kicker">Password Recovery</p>
          <h1>Set a new password</h1>
          <p>Create your new password, then sign in again.</p>
          <p className="admin-info-text">Use at least 12 characters with letters and numbers.</p>

          {!user ? (
            <p className="admin-info-text">
              Open this page from the recovery link sent to your email to activate reset mode.
            </p>
          ) : null}

          <form className="admin-auth-form" onSubmit={handleRecoverySubmit}>
            <label htmlFor="admin-new-password">New password</label>
            <input
              id="admin-new-password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              required
            />

            <label htmlFor="admin-confirm-password">Confirm password</label>
            <input
              id="admin-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              required
            />

            {error ? <p className="admin-error-text">{error}</p> : null}

            <button type="submit" className="cta-button" disabled={submitting || !user}>
              {submitting ? 'Updating...' : 'Update password'}
            </button>

            <Link to="/admin/login" className="admin-text-link">
              Back to login
            </Link>
          </form>
        </section>
      </div>
    )
  }

  return (
    <div className="container route-page">
      <Seo title="Admin Login" description="Sign in to the AffMandu admin panel." path="/admin/login" noindex />
      <section className="admin-auth-card reveal" style={{ '--delay': '0.04s' }}>
        <p className="route-kicker">Admin Login</p>
        <h1>Sign in to manage AffMandu data</h1>
        <p>Use your Supabase email/password account to access protected CRUD tools.</p>

        <form className="admin-auth-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Email</label>
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          {error ? <p className="admin-error-text">{error}</p> : null}
          {info ? <p className="admin-info-text">{info}</p> : null}

          <button type="submit" className="cta-button" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>

          <button
            type="button"
            className="admin-text-button"
            onClick={handleForgotPassword}
            disabled={resetSending}
          >
            {resetSending ? 'Sending reset link...' : 'Forgot password?'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default AdminLoginPage
