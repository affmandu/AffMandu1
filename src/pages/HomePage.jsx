import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Search, Sparkles } from 'lucide-react'
import CategoryTile from '../components/CategoryTile.jsx'
import NetworkCard from '../components/NetworkCard.jsx'
import ProgramCard from '../components/ProgramCard.jsx'
import NewsletterSignupBand from '../components/NewsletterSignupBand.jsx'
import Seo from '../components/Seo.jsx'
import { useDirectory } from '../context/DirectoryContext.jsx'
import {
  makeCollectionSchema,
  makeOrganizationSchema,
  makeWebsiteSchema,
} from '../lib/structuredData.js'

function HomePage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const {
    brands,
    categories,
    networks,
    totals,
    getBrand,
    getNetwork,
    getFeaturedPrograms,
    getProgramsByNetwork,
    getCategoryProgramCount,
  } = useDirectory()

  const featuredPrograms = getFeaturedPrograms()
  const homeDescription =
    'Discover affiliate networks and direct in-house programs by payout model, approval speed, and category.'

  const homeSchema = useMemo(
    () => [
      makeWebsiteSchema(),
      makeOrganizationSchema(),
      makeCollectionSchema({
        name: 'AffMandu Featured Affiliate Programs',
        description: homeDescription,
        path: '/',
        itemPaths: featuredPrograms.map((program) => `/program/${program.slug}`),
      }),
    ],
    [featuredPrograms],
  )

  const handleSearchSubmit = (event) => {
    event.preventDefault()

    const trimmedQuery = searchQuery.trim()

    if (!trimmedQuery) {
      navigate('/search')
      return
    }

    navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`)
  }

  return (
    <>
      <Seo
        title="Affiliate Programs Directory"
        description={homeDescription}
        path="/"
        image="/og-cover.svg"
        jsonLd={homeSchema}
      />
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy reveal" style={{ '--delay': '0.05s' }}>
            <p className="eyebrow">
              <Sparkles size={14} /> Affiliate discovery, simplified
            </p>
            <h1>AffMandu helps you find networks and direct affiliate programs that convert.</h1>
            <p>
              Discover high-quality affiliate offers by niche, payout model, and approval speed. We track
              both network-hosted programs and in-house programs run directly by brands.
            </p>
            <form className="hero-search" onSubmit={handleSearchSubmit}>
              <Search size={18} />
              <input
                type="text"
                placeholder="Search programs, brands, or networks"
                aria-label="Search programs, brands, or networks"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <button type="submit">Search</button>
            </form>
            <div className="hero-links">
              <Link to="/categories" className="pill-link">
                Browse Categories <ArrowRight size={15} />
              </Link>
              <a href="#featured-programs" className="pill-link pill-link-muted">
                Top Programs This Week
              </a>
            </div>
            <ul className="stat-row">
              <li>
                <strong>{totals.programs}+</strong>
                <span>Programs</span>
              </li>
              <li>
                <strong>{totals.networks}</strong>
                <span>Affiliate Networks</span>
              </li>
              <li>
                <strong>{totals.brands}</strong>
                <span>Brands Tracked</span>
              </li>
            </ul>
          </div>

          <aside className="hero-panel reveal" style={{ '--delay': '0.15s' }}>
            <h3>Trending Right Now</h3>
            {featuredPrograms.slice(0, 3).map((program) => {
              const brand = getBrand(program.brandSlug)
              const network = program.networkSlug ? getNetwork(program.networkSlug) : null

              if (!brand) {
                return null
              }

              return (
                <Link key={program.slug} to={`/program/${program.slug}`} className="trend-item">
                  <div>
                    <p>{program.name}</p>
                    <span>
                      {brand.name} · {network ? network.name : 'In-House'}
                    </span>
                  </div>
                  <strong>{program.epc}</strong>
                </Link>
              )
            })}
            {!featuredPrograms.length && <p className="subtle-text">No featured programs available yet.</p>}
            <div className="hero-panel-footer">
              <span>{brands.filter((brand) => !brand.networkSlug).length} direct in-house brands live</span>
              <Link to="/categories">See all</Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="section-head">
            <h2>Affiliate Networks</h2>
            <p>Start with proven networks to access multiple vetted programs.</p>
          </div>
          <div className="network-grid">
            {networks.map((network, index) => (
              <NetworkCard
                key={network.slug}
                network={network}
                programCount={getProgramsByNetwork(network.slug).length}
                style={{ '--delay': `${0.05 * index}s` }}
              />
            ))}
          </div>
        </div>
      </section>

      <section id="featured-programs" className="section-block section-soft">
        <div className="container">
          <div className="section-head">
            <h2>Featured Programs</h2>
            <p>Mix of network-powered and direct in-house deals with strong EPC.</p>
          </div>
          <div className="program-grid">
            {featuredPrograms.map((program, index) => {
              const brand = getBrand(program.brandSlug)
              const network = program.networkSlug ? getNetwork(program.networkSlug) : null

              if (!brand) {
                return null
              }

              return (
                <ProgramCard
                  key={program.slug}
                  program={program}
                  brand={brand}
                  network={network}
                  style={{ '--delay': `${0.04 * index}s` }}
                />
              )
            })}
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="section-head">
            <h2>Explore By Category</h2>
            <p>Find the right offers by your niche and audience intent.</p>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <CategoryTile
                key={category.slug}
                category={category}
                programCount={getCategoryProgramCount(category.slug)}
                style={{ '--delay': `${0.05 * index}s` }}
              />
            ))}
          </div>
        </div>
      </section>

      <NewsletterSignupBand />

      <section className="section-block cta-band">
        <div className="container cta-grid">
          <div>
            <h2>Need a quick shortlist?</h2>
            <p>
              Start with 5 hand-picked programs by niche, including both network and in-house options.
            </p>
          </div>
          <Link to="/categories" className="cta-button">
            Build My Shortlist <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </>
  )
}

export default HomePage
