import {
  ArrowRight,
  BarChart3,
  Compass,
  Database,
  Layers,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'

function AboutPage() {
  return (
    <div className="container route-page">
      <Seo
        title="About AffMandu"
        description="Learn what AffMandu is, how affiliate directory data is organized, and how we help marketers discover better programs."
        path="/about"
      />

      <header className="route-hero reveal about-hero" style={{ '--delay': '0.04s' }}>
        <div className="route-hero-split">
          <div className="route-hero-content">
            <p className="route-kicker">About Us</p>
            <h1>AffMandu helps you compare affiliate opportunities faster.</h1>
            <p>
              We organize network-powered and in-house affiliate programs into one directory so you can move from
              discovery to decision without digging through scattered pages.
            </p>
            <div className="about-hero-actions">
              <Link to="/programs" className="cta-button">
                Explore Programs <ArrowRight size={15} />
              </Link>
              <Link to="/contact" className="inline-link">
                Send a correction <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <aside className="about-hero-panel">
            <h3>What makes AffMandu useful</h3>
            <div className="about-panel-list">
              <p>
                <Compass size={14} /> Program-first discovery with brand + network context
              </p>
              <p>
                <BarChart3 size={14} /> Commission, cookie window, payout model, approval timing
              </p>
              <p>
                <Layers size={14} /> Category, network, brand, and program pages that link cleanly
              </p>
              <p>
                <ShieldCheck size={14} /> Built to improve data quality over time
              </p>
            </div>
          </aside>
        </div>
      </header>

      <section className="route-section about-stat-grid reveal" style={{ '--delay': '0.08s' }}>
        <article className="about-stat-card">
          <p className="about-stat-label">Directory model</p>
          <strong>Programs + Networks + Brands</strong>
          <span>Multiple entry points to the same opportunity data.</span>
        </article>
        <article className="about-stat-card">
          <p className="about-stat-label">Decision focus</p>
          <strong>Payout-first comparison</strong>
          <span>Quickly review commission and application route before clicking out.</span>
        </article>
        <article className="about-stat-card">
          <p className="about-stat-label">Coverage style</p>
          <strong>Network and in-house offers</strong>
          <span>Not limited to a single network ecosystem.</span>
        </article>
      </section>

      <section className="route-section legal-content-card reveal" style={{ '--delay': '0.12s' }}>
        <div className="about-section-head">
          <h2>
            <Database size={16} /> What we index
          </h2>
          <p>Structured listings designed for comparison, not just collection.</p>
        </div>
        <div className="about-card-grid">
          <article className="about-mini-card">
            <h3>Network-listed programs</h3>
            <p>Offers routed through affiliate networks such as Impact, CJ Affiliate, and PartnerStack.</p>
          </article>
          <article className="about-mini-card">
            <h3>Direct in-house programs</h3>
            <p>Programs managed by brands directly without a network middle layer.</p>
          </article>
          <article className="about-mini-card">
            <h3>Category pages</h3>
            <p>Niche-first browsing so users can shortlist relevant programs faster.</p>
          </article>
          <article className="about-mini-card">
            <h3>Brand + network context</h3>
            <p>Dedicated pages that show relationships and related programs in one place.</p>
          </article>
        </div>
      </section>

      <section className="route-section legal-content-card reveal" style={{ '--delay': '0.16s' }}>
        <div className="about-section-head">
          <h2>
            <Search size={16} /> How to use AffMandu
          </h2>
          <p>Three simple paths depending on what you know already.</p>
        </div>
        <div className="about-flow-grid">
          <article className="about-flow-card">
            <span>01</span>
            <h3>Start with categories</h3>
            <p>Best when you know your niche but not the exact brand yet.</p>
          </article>
          <article className="about-flow-card">
            <span>02</span>
            <h3>Browse networks</h3>
            <p>Best when you want breadth and to compare multiple vetted programs quickly.</p>
          </article>
          <article className="about-flow-card">
            <span>03</span>
            <h3>Open the program page</h3>
            <p>Review commission, cookie window, approval timing, and apply route before proceeding.</p>
          </article>
        </div>
      </section>

      <section className="detail-grid route-section">
        <article className="detail-card reveal" style={{ '--delay': '0.2s' }}>
          <h3>
            <Users size={16} /> Who it is for
          </h3>
          <div className="about-bullet-stack">
            <p>Affiliate marketers building or expanding a portfolio</p>
            <p>Content publishers comparing monetization options</p>
            <p>Growth teams researching partner channels and payout structures</p>
          </div>
        </article>

        <article className="detail-card reveal" style={{ '--delay': '0.24s' }}>
          <h3>
            <BarChart3 size={16} /> Why the structure matters
          </h3>
          <div className="about-bullet-stack">
            <p>Cleaner search and internal linking across categories, brands, and networks</p>
            <p>Program-first UX without losing grouping context</p>
            <p>Better SEO and fewer duplicate content patterns</p>
          </div>
        </article>
      </section>

      <section className="route-section about-note-band reveal" style={{ '--delay': '0.28s' }}>
        <div>
          <h2>
            <ShieldCheck size={16} /> Data quality and limitations
          </h2>
          <p>
            Program terms can change. Always verify commission, cookie window, approval timing, and application
            route on the official brand or network page before applying.
          </p>
        </div>
        <div>
          <h2>Help improve the directory</h2>
          <p>
            Found outdated information or a missing program? Use the <Link to="/contact">Contact page</Link> to
            send a correction request.
          </p>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
