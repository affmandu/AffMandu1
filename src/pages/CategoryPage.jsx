import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Layers } from 'lucide-react'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import ListControls from '../components/ListControls.jsx'
import PaginationControls from '../components/PaginationControls.jsx'
import ProgramCard from '../components/ProgramCard.jsx'
import Seo from '../components/Seo.jsx'
import { useDirectory } from '../context/DirectoryContext.jsx'
import {
  PAGE_SIZES,
  compareStrings,
  matchesText,
  paginate,
  parseApprovalDays,
  parseCommissionValue,
  parseEpcValue,
} from '../lib/directoryUi.js'
import { makeBreadcrumbSchema, makeCollectionSchema } from '../lib/structuredData.js'

function CategoryPage() {
  const { slug } = useParams()
  const { getBrand, getCategory, getNetwork, getProgramsByCategory } = useDirectory()
  const category = getCategory(slug)
  const [searchInput, setSearchInput] = useState('')
  const [sortBy, setSortBy] = useState('epc_desc')
  const [typeFilter, setTypeFilter] = useState('all')
  const [networkFilter, setNetworkFilter] = useState('all')
  const [payoutFilter, setPayoutFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [page, setPage] = useState(1)
  const categoryPrograms = useMemo(
    () => (category ? [...getProgramsByCategory(slug)] : []),
    [category, getProgramsByCategory, slug],
  )
  const networkPrograms = categoryPrograms.filter((program) => program.type === 'network')
  const inhousePrograms = categoryPrograms.filter((program) => program.type === 'inhouse')
  const networkSlugs = [...new Set(networkPrograms.map((program) => program.networkSlug))]
  const linkedNetworks = networkSlugs.map((networkSlug) => getNetwork(networkSlug)).filter(Boolean)
  const payoutOptions = [...new Set(categoryPrograms.map((program) => program.payoutModel).filter(Boolean))].sort(
    compareStrings,
  )

  const visiblePrograms = useMemo(() => {
    const next = categoryPrograms.filter((program) => {
      const brand = getBrand(program.brandSlug)
      const network = program.networkSlug ? getNetwork(program.networkSlug) : null
      const matchesSearch = matchesText(
        [program.name, program.commission, program.payoutModel, brand?.name, network?.name],
        searchInput,
      )
      const matchesType = typeFilter === 'all' || program.type === typeFilter
      const matchesNetwork =
        networkFilter === 'all' ||
        (networkFilter === 'inhouse' ? !program.networkSlug : program.networkSlug === networkFilter)
      const matchesPayout = payoutFilter === 'all' || program.payoutModel === payoutFilter

      return matchesSearch && matchesType && matchesNetwork && matchesPayout
    })

    return next.sort((a, b) => {
      switch (sortBy) {
        case 'name_asc':
          return compareStrings(a.name, b.name)
        case 'recent_desc':
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        case 'cookie_desc':
          return b.cookieDays - a.cookieDays
        case 'approval_asc':
          return parseApprovalDays(a.approvalTime) - parseApprovalDays(b.approvalTime)
        case 'commission_desc':
          return parseCommissionValue(b.commission) - parseCommissionValue(a.commission)
        case 'epc_desc':
        default:
          return parseEpcValue(b.epc) - parseEpcValue(a.epc)
      }
    })
  }, [categoryPrograms, getBrand, getNetwork, searchInput, typeFilter, networkFilter, payoutFilter, sortBy])

  const pagedPrograms = paginate(visiblePrograms, page, PAGE_SIZES.category)
  const pagedNetworkPrograms = pagedPrograms.items.filter((program) => program.type === 'network')
  const pagedInhousePrograms = pagedPrograms.items.filter((program) => program.type === 'inhouse')

  if (!category) {
    return (
      <div className="container route-page">
        <Seo title="Category not found" description="This category is not available." path={`/category/${slug}`} noindex />
        <section className="empty-state reveal" style={{ '--delay': '0.04s' }}>
          <h1>Category not found</h1>
          <p>The category you requested does not exist in AffMandu yet.</p>
          <Link to="/categories">Go to categories</Link>
        </section>
      </div>
    )
  }

  const pageTitle = category.seoTitle || `${category.name} Affiliate Programs`
  const pageDescription = category.seoDescription || category.description
  const pagePath = `/category/${category.slug}`
  const schema = [
    makeBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Categories', path: '/categories' },
      { name: category.name, path: pagePath },
    ]),
    makeCollectionSchema({
      name: pageTitle,
      description: pageDescription,
      path: pagePath,
      itemPaths: categoryPrograms.map((program) => `/program/${program.slug}`),
    }),
  ]

  return (
    <div className="container route-page">
      <Seo title={pageTitle} description={pageDescription} path={pagePath} jsonLd={schema} />
      <Breadcrumbs
        items={[
          { name: 'Home', to: '/' },
          { name: 'Categories', to: '/categories' },
          { name: category.name },
        ]}
      />
      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <Link to="/categories" className="back-link">
          <ArrowLeft size={15} /> All categories
        </Link>
        <p className="route-kicker" style={{ color: category.accent }}>
          <Layers size={14} /> {category.name}
        </p>
        <h1>{category.name} Affiliate Programs</h1>
        <p>{category.description}</p>
        <ul className="stat-row stat-row-tight">
          <li>
            <strong>{categoryPrograms.length}</strong>
            <span>Total programs</span>
          </li>
          <li>
            <strong>{networkPrograms.length}</strong>
            <span>Network listed</span>
          </li>
          <li>
            <strong>{inhousePrograms.length}</strong>
            <span>In-house</span>
          </li>
        </ul>
      </header>

      <ListControls
        searchValue={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value)
          setPage(1)
        }}
        searchPlaceholder={`Search ${category.name} programs`}
        sortValue={sortBy}
        onSortChange={(value) => {
          setSortBy(value)
          setPage(1)
        }}
        sortOptions={[
          { value: 'epc_desc', label: 'Highest EPC' },
          { value: 'recent_desc', label: 'Newest first' },
          { value: 'cookie_desc', label: 'Longest cookie' },
          { value: 'approval_asc', label: 'Fastest approval' },
          { value: 'commission_desc', label: 'Highest commission value' },
          { value: 'name_asc', label: 'Name A-Z' },
        ]}
        filters={[
          {
            key: 'type',
            label: 'Type',
            value: typeFilter,
            onChange: (value) => {
              setTypeFilter(value)
              setPage(1)
            },
            options: [
              { value: 'all', label: 'All types' },
              { value: 'network', label: 'Network' },
              { value: 'inhouse', label: 'In-house' },
            ],
          },
          {
            key: 'network',
            label: 'Network',
            value: networkFilter,
            onChange: (value) => {
              setNetworkFilter(value)
              setPage(1)
            },
            options: [{ value: 'all', label: 'All routes' }, { value: 'inhouse', label: 'Direct / In-house' }].concat(
              linkedNetworks.map((network) => ({ value: network.slug, label: network.name })),
            ),
          },
          {
            key: 'payout',
            label: 'Payout',
            value: payoutFilter,
            onChange: (value) => {
              setPayoutFilter(value)
              setPage(1)
            },
            options: [{ value: 'all', label: 'All payout models' }].concat(
              payoutOptions.map((payout) => ({ value: payout, label: payout })),
            ),
          },
        ]}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={pagedPrograms.totalItems ? pagedPrograms.endIndex - pagedPrograms.startIndex + 1 : 0}
        totalCount={visiblePrograms.length}
      />

      {!visiblePrograms.length ? (
        <section className="empty-state reveal" style={{ '--delay': '0.06s' }}>
          <h1>No matches</h1>
          <p>Try adjusting your filters or search query.</p>
          <button
            type="button"
            className="empty-state-button"
            onClick={() => {
              setSearchInput('')
              setSortBy('epc_desc')
              setTypeFilter('all')
              setNetworkFilter('all')
              setPayoutFilter('all')
              setPage(1)
            }}
          >
            Reset filters
          </button>
        </section>
      ) : null}

      {!!linkedNetworks.length && (
        <section className="route-section">
          <h2>Networks Active In This Category</h2>
          <div className="chip-row">
            {linkedNetworks.map((network) => (
              <Link key={network.slug} to={`/network/${network.slug}`} className="chip-link">
                {network.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {!!pagedNetworkPrograms.length && (
        <section className="route-section">
          <h2>Programs Under Networks</h2>
          <div className={viewMode === 'list' ? 'program-grid program-grid-list' : 'program-grid'}>
            {pagedNetworkPrograms.map((program, index) => {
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
        </section>
      )}

      {!!pagedInhousePrograms.length && (
        <section className="route-section">
          <h2>In-House Brand Programs</h2>
          <div className={viewMode === 'list' ? 'program-grid program-grid-list' : 'program-grid'}>
            {pagedInhousePrograms.map((program, index) => {
              const brand = getBrand(program.brandSlug)

              if (!brand) {
                return null
              }

              return (
                <ProgramCard
                  key={program.slug}
                  program={program}
                  brand={brand}
                  network={null}
                  style={{ '--delay': `${0.04 * index}s` }}
                />
              )
            })}
          </div>
        </section>
      )}

      {!!visiblePrograms.length && (
        <PaginationControls
          currentPage={pagedPrograms.currentPage}
          totalPages={pagedPrograms.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}

export default CategoryPage
