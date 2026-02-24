import Seo from '../components/Seo.jsx'

function TermsAndConditionsPage() {
  return (
    <div className="container route-page">
      <Seo
        title="Terms and Conditions"
        description="Review AffMandu's terms and conditions for use of the affiliate directory and related services."
        path="/terms-and-conditions"
      />

      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <p className="route-kicker">Terms and Conditions</p>
        <h1>Terms and Conditions</h1>
        <p>Effective date: February 20, 2026</p>
      </header>

      <section className="route-section legal-content-card reveal" style={{ '--delay': '0.08s' }}>
        <h2>Acceptance of terms</h2>
        <p>
          By using AffMandu, you agree to these terms and all applicable laws and regulations.
        </p>

        <h2>Directory content</h2>
        <p>
          Program, network, and brand details are provided for informational purposes. Terms and payouts can change
          and should be verified on official program pages.
        </p>

        <h2>No guarantee</h2>
        <p>
          We do not guarantee approval into any affiliate program, conversion performance, or earnings.
        </p>

        <h2>External links</h2>
        <p>
          AffMandu links to external websites. We are not responsible for the content, availability, or policies of
          third-party sites.
        </p>

        <h2>Permitted use</h2>
        <p>
          You may browse and use the directory for lawful purposes. Scraping, abuse, or attempts to disrupt service
          are prohibited.
        </p>

        <h2>Changes to terms</h2>
        <p>
          We may update these terms from time to time. Continued use after updates means you accept the revised
          terms.
        </p>

        <h2>Contact</h2>
        <p>Questions regarding terms: legal@affmandu.com</p>
      </section>
    </div>
  )
}

export default TermsAndConditionsPage
