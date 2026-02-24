import { Component } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, RefreshCw } from 'lucide-react'

class RouteErrorBoundaryInner extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('RouteErrorBoundary caught an error:', error, errorInfo)
    }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null })
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    const { children } = this.props
    const { hasError, error } = this.state

    if (!hasError) {
      return children
    }

    return (
      <div className="container route-page">
        <section className="error-boundary-card reveal" style={{ '--delay': '0.04s' }}>
          <div className="error-boundary-icon" aria-hidden="true">
            <AlertTriangle size={18} />
          </div>
          <h1>Something broke on this page</h1>
          <p>
            A rendering error occurred while loading this route. The rest of the site is still available.
          </p>
          {import.meta.env.DEV && error?.message ? (
            <pre className="error-boundary-debug">{error.message}</pre>
          ) : null}
          <div className="error-boundary-actions">
            <button type="button" className="empty-state-button" onClick={this.handleRetry}>
              <RefreshCw size={15} /> Try again
            </button>
            <Link to="/">Go to homepage</Link>
          </div>
        </section>
      </div>
    )
  }
}

function RouteErrorBoundary({ children, resetKey }) {
  return <RouteErrorBoundaryInner resetKey={resetKey}>{children}</RouteErrorBoundaryInner>
}

export default RouteErrorBoundary
