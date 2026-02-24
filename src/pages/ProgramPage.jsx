import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BadgeDollarSign,
  Building2,
  Clock4,
  ExternalLink,
  Globe,
} from 'lucide-react'
import ProgramCard from '../components/ProgramCard.jsx'
import BrandLogo from '../components/BrandLogo.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import Seo from '../components/Seo.jsx'
import { useDirectory } from '../context/DirectoryContext.jsx'
import { trackAffiliateApplyClick } from '../lib/clickTracking.js'
import { buildAbsoluteUrl } from '../lib/seo.js'
import { makeBreadcrumbSchema, makeCollectionSchema } from '../lib/structuredData.js'
import { normalizeDomainInput, toSafeExternalUrl } from '../lib/validation.js'

function ProgramPage() {
  const { slug } = useParams()
  const { getBrand, getCategory, getNetwork, getProgram, getProgramsByCategory } = useDirectory()
  const program = getProgram(slug)

  if (!program) {
    return (
      <div className="container route-page">
        <Seo
          title="Program not found"
          description="This affiliate program page is not available."
          path={`/program/${slug}`}
          noindex
        />
        <section className="empty-state reveal" style={{ '--delay': '0.04s' }}>
          <h1>Program not found</h1>
          <p>Try browsing categories to find available opportunities.</p>
          <Link to="/categories">Browse categories</Link>
        </section>
      </div>
    )
  }

  const brand = getBrand(program.brandSlug)
  const network = program.networkSlug ? getNetwork(program.networkSlug) : null
  const category = getCategory(program.categorySlug)

  if (!brand || !category) {
    return (
      <div className="container route-page">
        <Seo
          title="Program data incomplete"
          description="This affiliate program record is incomplete."
          path={`/program/${program.slug}`}
          noindex
        />
        <section className="empty-state reveal" style={{ '--delay': '0.04s' }}>
          <h1>Program data incomplete</h1>
          <p>This program is missing its linked brand/category record.</p>
          <Link to="/programs">Back to programs</Link>
        </section>
      </div>
    )
  }

  const relatedPrograms = getProgramsByCategory(program.categorySlug)
    .filter((item) => item.slug !== program.slug)
    .slice(0, 3)
  const applyUrl = network ? program.affiliateLink || network.website : program.affiliateLink || null
  const safeApplyUrl = toSafeExternalUrl(applyUrl, { allowBareDomain: true })
  const pageTitle = program.seoTitle || program.name
  const pageDescription =
    program.seoDescription ||
    `${program.name} from ${brand.name}. Commission: ${program.commission}. ${network ? `Available via ${network.name}.` : 'Managed directly by the brand.'}`
  const pagePath = `/program/${program.slug}`
  const brandfetchClientId = import.meta.env.VITE_BRANDFETCH_CLIENT_ID
  const normalizedBrandDomain = normalizeDomainInput(brand.domain || '')
  const logoUrl = normalizedBrandDomain
    ? `https://cdn.brandfetch.io/domain/${encodeURIComponent(normalizedBrandDomain)}${brandfetchClientId ? `?c=${encodeURIComponent(brandfetchClientId)}` : ''}`
    : '/og-cover.svg'
  const schema = [
    makeBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Programs', path: '/programs' },
      { name: program.name, path: pagePath },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: pageTitle,
      description: pageDescription,
      url: buildAbsoluteUrl(pagePath),
    },
    makeCollectionSchema({
      name: `Related ${category.name} Programs`,
      description: `Alternative affiliate programs in ${category.name}.`,
      path: pagePath,
      itemPaths: relatedPrograms.map((item) => `/program/${item.slug}`),
    }),
  ]
  const handleAffiliateApplyClick = () => {
    if (!safeApplyUrl) {
      return
    }

    void trackAffiliateApplyClick({
      program,
      brand,
      network,
      destinationUrl: safeApplyUrl,
      placement: 'program_page_cta',
    })
  }

  return (
    <div className="container route-page">
      <Seo
        title={pageTitle}
        description={pageDescription}
        path={pagePath}
        image={logoUrl}
        jsonLd={schema}
      />
      <Breadcrumbs
        items={[
          { name: 'Home', to: '/' },
          { name: 'Programs', to: '/programs' },
          { name: program.name },
        ]}
      />
      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <div className="route-hero-split">
          <div className="route-hero-content">
            <Link to={`/brand/${brand.slug}`} className="back-link">
              <ArrowLeft size={15} /> Back to {brand.name}
            </Link>
            <h1>{program.name}</h1>
            <p>
              {program.type === 'inhouse'
                ? `${brand.name} runs this offer as a direct in-house partnership.`
                : `${brand.name} runs this offer via ${network ? network.name : 'a network'}.`}
            </p>
          </div>
          <div className="route-hero-media">
            <BrandLogo brand={brand} size="lg" />
          </div>
        </div>
      </header>

      <section className="detail-grid">
        <article className="detail-card reveal" style={{ '--delay': '0.05s' }}>
          <h3>Commission Structure</h3>
          <p>
            <BadgeDollarSign size={14} /> {program.commission}
          </p>
          <p>
            <Clock4 size={14} /> {program.payoutModel} payout model
          </p>
          <p>
            <Clock4 size={14} /> {program.cookieDays}-day cookie window
          </p>
          {program.affiliateLink ? (
            <p>
              <ExternalLink size={14} /> Affiliate link available
            </p>
          ) : null}
        </article>

        <article className="detail-card reveal" style={{ '--delay': '0.1s' }}>
          <h3>Program Context</h3>
          <p>
            <Building2 size={14} /> Brand: <Link to={`/brand/${brand.slug}`}>{brand.name}</Link>
          </p>
          <p>
            <Globe size={14} /> {network ? `Network: ${network.name}` : 'Network: Not required'}
          </p>
          <p>
            <ArrowRight size={14} /> Category: <Link to={`/category/${category.slug}`}>{category.name}</Link>
          </p>
        </article>
      </section>

      <section className="route-section">
        <div className="cta-inline">
          <div>
            <h2>Ready to apply?</h2>
            <p className="program-cta-text">
              Use the listed brand/network route and prepare your traffic source summary before applying.
            </p>
          </div>
          {safeApplyUrl ? (
            <a
              href={safeApplyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-button"
              onClick={handleAffiliateApplyClick}
            >
              {program.affiliateLink ? 'Apply Now' : network ? `Apply via ${network.name}` : 'Apply Now'}{' '}
              <ArrowRight size={15} />
            </a>
          ) : (
            <Link to={`/brand/${brand.slug}`} className="cta-button">
              Open Brand Program <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </section>

      {!!relatedPrograms.length && (
        <section className="route-section">
          <h2>Related in {category.name}</h2>
          <div className="program-grid">
            {relatedPrograms.map((relatedProgram, index) => {
              const relatedBrand = getBrand(relatedProgram.brandSlug)
              const relatedNetwork = relatedProgram.networkSlug
                ? getNetwork(relatedProgram.networkSlug)
                : null

              if (!relatedBrand) {
                return null
              }

              return (
                <ProgramCard
                  key={relatedProgram.slug}
                  compact
                  program={relatedProgram}
                  brand={relatedBrand}
                  network={relatedNetwork}
                  style={{ '--delay': `${0.04 * index}s` }}
                />
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

export default ProgramPage
