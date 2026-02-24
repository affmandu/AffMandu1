import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Building2, ExternalLink, Globe, MapPin } from 'lucide-react'
import ProgramCard from '../components/ProgramCard.jsx'
import BrandLogo from '../components/BrandLogo.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import Seo from '../components/Seo.jsx'
import { useDirectory } from '../context/DirectoryContext.jsx'
import { makeBreadcrumbSchema, makeCollectionSchema } from '../lib/structuredData.js'
import { toSafeExternalUrl } from '../lib/validation.js'

function BrandPage() {
  const { slug } = useParams()
  const { getBrand, getNetwork, getProgramsByBrand } = useDirectory()
  const brand = getBrand(slug)

  if (!brand) {
    return (
      <div className="container route-page">
        <Seo title="Brand not found" description="This brand is not available." path={`/brand/${slug}`} noindex />
        <section className="empty-state reveal" style={{ '--delay': '0.04s' }}>
          <h1>Brand not found</h1>
          <p>That brand page has not been added yet.</p>
          <Link to="/">Return home</Link>
        </section>
      </div>
    )
  }

  const network = brand.networkSlug ? getNetwork(brand.networkSlug) : null
  const brandPrograms = getProgramsByBrand(slug)
  const brandWebsite = toSafeExternalUrl(brand.domain, { allowBareDomain: true })
  const pageTitle = brand.seoTitle || `${brand.name} Affiliate Programs`
  const pageDescription = brand.seoDescription || brand.summary
  const pagePath = `/brand/${brand.slug}`
  const schema = [
    makeBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Brands', path: '/brands' },
      { name: brand.name, path: pagePath },
    ]),
    makeCollectionSchema({
      name: `${brand.name} Affiliate Programs`,
      description: pageDescription,
      path: pagePath,
      itemPaths: brandPrograms.map((program) => `/program/${program.slug}`),
    }),
  ]

  return (
    <div className="container route-page">
      <Seo title={pageTitle} description={pageDescription} path={pagePath} jsonLd={schema} />
      <Breadcrumbs
        items={[
          { name: 'Home', to: '/' },
          { name: 'Brands', to: '/brands' },
          { name: brand.name },
        ]}
      />
      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <div className="route-hero-split">
          <div className="route-hero-content">
            <Link to="/" className="back-link">
              <ArrowLeft size={15} /> Home
            </Link>
            <h1>{brand.name}</h1>
            <p>{brand.summary}</p>
          </div>
          <div className="route-hero-media">
            <BrandLogo brand={brand} size="lg" />
            {brandWebsite ? (
              <a
                href={brandWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="network-visit-button brand-visit-button"
              >
                Visit {brand.name} <ExternalLink size={14} />
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <section className="detail-grid">
        <article className="detail-card reveal" style={{ '--delay': '0.05s' }}>
          <h3>Brand Snapshot</h3>
          <p>
            <MapPin size={14} /> {brand.location}
          </p>
          {brand.domain ? <p>Domain: {brand.domain}</p> : null}
          <p>
            <Building2 size={14} /> {brandPrograms.length} active program(s)
          </p>
          <p>
            <Globe size={14} /> {network ? `Listed on ${network.name}` : 'Runs an in-house program'}
          </p>
        </article>

        {network ? (
          <article className="detail-card reveal" style={{ '--delay': '0.1s' }}>
            <h3>Network Connection</h3>
            <div className="network-connection-row">
              <p>{brand.name} accepts affiliates through {network.name}.</p>
              <Link to={`/network/${network.slug}`} className="inline-link">
                View {network.name}
              </Link>
            </div>
          </article>
        ) : (
          <article className="detail-card reveal" style={{ '--delay': '0.1s' }}>
            <h3>Direct Program</h3>
            <p>This brand manages approvals and payouts directly without a network middle layer.</p>
          </article>
        )}
      </section>

      <section className="route-section">
        <h2>{brand.name} Programs</h2>
        <div className="program-grid">
          {brandPrograms.map((program, index) => (
            <ProgramCard
              key={program.slug}
              program={program}
              brand={brand}
              network={program.networkSlug ? getNetwork(program.networkSlug) : null}
              style={{ '--delay': `${0.04 * index}s` }}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export default BrandPage
