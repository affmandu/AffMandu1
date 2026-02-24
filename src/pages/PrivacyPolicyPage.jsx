import Seo from '../components/Seo.jsx'

function PrivacyPolicyPage() {
  return (
    <div className="container route-page">
      <Seo
        title="Privacy Policy"
        description="Read AffMandu's privacy policy and understand how we collect, use, and protect information."
        path="/privacy-policy"
      />

      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <p className="route-kicker">Privacy Policy</p>
        <h1>Privacy Policy</h1>
        <p>Effective date: February 20, 2026</p>
      </header>

      <section className="route-section legal-content-card reveal" style={{ '--delay': '0.08s' }}>
        <h2>Information we collect</h2>
        <p>
          We may collect basic analytics, device/browser information, and information you submit when contacting
          us. We do not sell personal data.
        </p>

        <h2>How we use information</h2>
        <p>
          Data is used to operate the directory, improve user experience, detect abuse, and respond to support or
          correction requests.
        </p>

        <h2>Cookies and tracking</h2>
        <p>
          We may use cookies and similar technologies for performance and analytics. Third-party services may set
          their own cookies under their policies.
        </p>

        <h2>Affiliate links</h2>
        <p>
          Some program links are affiliate links that may generate commissions. This does not increase your cost.
        </p>

        <h2>Data protection</h2>
        <p>
          We use reasonable security controls, but no internet transmission or storage method is fully guaranteed.
        </p>

        <h2>Contact</h2>
        <p>Privacy requests: legal@affmandu.com</p>
      </section>
    </div>
  )
}

export default PrivacyPolicyPage
