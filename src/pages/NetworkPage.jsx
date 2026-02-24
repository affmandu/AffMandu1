import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CircleDollarSign, ExternalLink, Globe, Hourglass } from 'lucide-react'
import ProgramCard from '../components/ProgramCard.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import NetworkLogo from '../components/NetworkLogo.jsx'
import Seo from '../components/Seo.jsx'
import { useDirectory } from '../context/DirectoryContext.jsx'
import { makeBreadcrumbSchema, makeCollectionSchema } from '../lib/structuredData.js'
import { toSafeExternalUrl } from '../lib/validation.js'

function NetworkPage() {
  const { slug } = useParams()
  const { getNetwork, getProgramsByNetwork, getBrand } = useDirectory()
  const network = getNetwork(slug)

  if (!network) {
    return (
      <div className="container route-page">
        <Seo
          title="Network not found"
          description="This affiliate network page is not available."
          path={`/network/${slug}`}
          noindex
        />
        <section className="empty-state reveal" style={{ '--delay': '0.04s' }}>
          <h1>Network not found</h1>
          <p>The network page you requested does not exist yet.</p>
          <Link to="/networks">Back to networks</Link>
        </section>
      </div>
    )
  }

  const networkPrograms = getProgramsByNetwork(slug)
  const safeNetworkWebsite = toSafeExternalUrl(network.website, { allowBareDomain: true })
  const pageTitle = network.seoTitle || `${network.name} Affiliate Network`
  const pageDescription =
    network.seoDescription ||
    network.description ||
    `${network.name} affiliate network with ${networkPrograms.length} listed programs on AffMandu.`
  const pagePath = `/network/${network.slug}`
  const schema = [
    makeBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Networks', path: '/networks' },
      { name: network.name, path: pagePath },
    ]),
    makeCollectionSchema({
      name: `${network.name} Programs`,
      description: pageDescription,
      path: pagePath,
      itemPaths: networkPrograms.map((program) => `/program/${program.slug}`),
    }),
  ]

  return (
    <div className="container route-page">
      <Seo title={pageTitle} description={pageDescription} path={pagePath} jsonLd={schema} />
      <Breadcrumbs
        items={[
          { name: 'Home', to: '/' },
          { name: 'Networks', to: '/networks' },
          { name: network.name },
        ]}
      />
      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <div className="route-hero-split">
          <div className="route-hero-content">
            <Link to="/networks" className="back-link">
              <ArrowLeft size={15} /> All networks
            </Link>
            <h1>{network.name}</h1>
            <p>{network.description || network.supportLevel}</p>
          </div>
          <div className="route-hero-media">
            <NetworkLogo network={network} size="lg" />
          </div>
        </div>
      </header>

      <section className="detail-grid">
        <article className="detail-card reveal" style={{ '--delay': '0.05s' }}>
          <h3>Network Snapshot</h3>
          <p>
            <CircleDollarSign size={14} /> Payout window: {network.payoutWindow}
          </p>
          <p>
            <Hourglass size={14} /> Avg approval: {network.avgApproval}
          </p>
          <p>
            <ArrowRight size={14} /> {networkPrograms.length} active program(s)
          </p>
        </article>

        <article className="detail-card reveal" style={{ '--delay': '0.1s' }}>
          <h3>Network Website</h3>
          <div className="network-website-row">
            <p>
              <Globe size={14} /> {network.website}
            </p>
            {safeNetworkWebsite ? (
              <a
                href={safeNetworkWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="network-visit-button"
              >
                Open {network.name} <ExternalLink size={14} />
              </a>
            ) : null}
          </div>
        </article>
      </section>

      <section className="route-section">
        <h2>{network.name} Programs</h2>
        {networkPrograms.length ? (
          <div className="program-grid">
            {networkPrograms.map((program, index) => {
              const brand = getBrand(program.brandSlug)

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
        ) : (
          <p className="inline-muted">No programs listed under this network yet.</p>
        )}
      </section>
    </div>
  )
}

export default NetworkPage
