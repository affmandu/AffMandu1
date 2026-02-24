import { Link } from 'react-router-dom'
import { Mail, MessageSquare, ShieldAlert } from 'lucide-react'
import Seo from '../components/Seo.jsx'

function ContactPage() {
  return (
    <div className="container route-page">
      <Seo
        title="Contact Us"
        description="Contact AffMandu for listing corrections, partnerships, and support requests."
        path="/contact"
      />

      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <p className="route-kicker">Contact Us</p>
        <h1>Reach the AffMandu team</h1>
        <p>
          For listing updates, partnership requests, and support, use the contact channels below.
        </p>
      </header>

      <section className="detail-grid route-section">
        <article className="detail-card reveal" style={{ '--delay': '0.08s' }}>
          <h3>
            <Mail size={16} /> General contact
          </h3>
          <p>Email: <a href="mailto:hello@affmandu.com">hello@affmandu.com</a></p>
          <p>We usually respond within 2 business days.</p>
        </article>

        <article className="detail-card reveal" style={{ '--delay': '0.12s' }}>
          <h3>
            <MessageSquare size={16} /> Listing corrections
          </h3>
          <p>Include the page URL and exact correction needed for quicker processing.</p>
          <p>Use: <a href="mailto:listings@affmandu.com">listings@affmandu.com</a></p>
        </article>
      </section>

      <section className="route-section legal-content-card reveal" style={{ '--delay': '0.16s' }}>
        <h2>
          <ShieldAlert size={16} /> Legal and privacy questions
        </h2>
        <p>
          For legal/privacy concerns, review our <Link to="/privacy-policy">Privacy Policy</Link> and{' '}
          <Link to="/terms-and-conditions">Terms and Conditions</Link>, then contact us via{' '}
          <a href="mailto:legal@affmandu.com">legal@affmandu.com</a>.
        </p>
      </section>
    </div>
  )
}

export default ContactPage
