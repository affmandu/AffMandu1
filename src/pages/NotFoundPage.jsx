import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'

function NotFoundPage() {
  return (
    <div className="container route-page">
      <Seo title="Page not found" description="The page you requested does not exist." path="/404" noindex />
      <section className="empty-state reveal" style={{ '--delay': '0.04s' }}>
        <h1>404</h1>
        <p>The page you requested does not exist.</p>
        <Link to="/">Back to home</Link>
      </section>
    </div>
  )
}

export default NotFoundPage
