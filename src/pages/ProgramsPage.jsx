import { Link, useSearchParams } from 'react-router-dom'
import { useMemo, useState } from 'react'
import ProgramCard from '../components/ProgramCard.jsx'
import ListControls from '../components/ListControls.jsx'
import PaginationControls from '../components/PaginationControls.jsx'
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
import { makeCollectionSchema } from '../lib/structuredData.js'

function ProgramsPage() {
  const [searchParams] = useSearchParams()
  const { programs, categories, networks, getBrand, getNetwork } = useDirectory()
  const query = (searchParams.get('q') || '').trim()
  const [searchInput, setSearchInput] = useState(query)
  const [sortBy, setSortBy] = useState('recent_desc')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [networkFilter, setNetworkFilter] = useState('all')
  const [payoutFilter, setPayoutFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [page, setPage] = useState(1)

  const filteredPrograms = useMemo(() => {
    const next = programs.filter((program) => {
      const brand = getBrand(program.brandSlug)
      const network = program.networkSlug ? getNetwork(program.networkSlug) : null
      const matchesSearch = matchesText(
        [
          program.name,
          program.commission,
          program.payoutModel,
          brand?.name,
          brand?.slug,
          network?.name,
          network?.slug,
        ],
        searchInput,
      )
      const matchesType = typeFilter === 'all' || program.type === typeFilter
      const matchesCategory = categoryFilter === 'all' || program.categorySlug === categoryFilter
      const matchesNetwork =
        networkFilter === 'all' ||
        (networkFilter === 'inhouse' ? !program.networkSlug : program.networkSlug === networkFilter)
      const matchesPayout = payoutFilter === 'all' || program.payoutModel === payoutFilter

      return matchesSearch && matchesType && matchesCategory && matchesNetwork && matchesPayout
    })

    const sorted = [...next].sort((a, b) => {
      switch (sortBy) {
        case 'epc_desc':
          return parseEpcValue(b.epc) - parseEpcValue(a.epc)
        case 'cookie_desc':
          return b.cookieDays - a.cookieDays
        case 'approval_asc':
          return parseApprovalDays(a.approvalTime) - parseApprovalDays(b.approvalTime)
        case 'commission_desc':
          return parseCommissionValue(b.commission) - parseCommissionValue(a.commission)
        case 'name_asc':
          return compareStrings(a.name, b.name)
        case 'recent_desc':
        default:
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      }
    })

    return sorted
  }, [
    programs,
    getBrand,
    getNetwork,
    searchInput,
    typeFilter,
    categoryFilter,
    networkFilter,
    payoutFilter,
    sortBy,
  ])

  const paged = paginate(filteredPrograms, page, PAGE_SIZES.programs)
  const networkPrograms = paged.items.filter((program) => program.type === 'network')
  const inhousePrograms = paged.items.filter((program) => program.type === 'inhouse')
  const totalMatches = filteredPrograms.length
  const description = searchInput.trim()
    ? `Browse ${totalMatches} affiliate program matches for ${searchInput.trim()} on AffMandu.`
    : 'Review affiliate programs by commission model, cookie window, network route, and in-house availability.'
  const schema = makeCollectionSchema({
    name: searchInput.trim() ? `Affiliate Program Search: ${searchInput.trim()}` : 'Affiliate Programs Directory',
    description,
    path: '/programs',
    itemPaths: filteredPrograms.map((program) => `/program/${program.slug}`),
  })
  const payoutOptions = [...new Set(programs.map((program) => program.payoutModel).filter(Boolean))].sort(compareStrings)

  const filters = [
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
      key: 'category',
      label: 'Category',
      value: categoryFilter,
      onChange: (value) => {
        setCategoryFilter(value)
        setPage(1)
      },
      options: [{ value: 'all', label: 'All categories' }].concat(
        categories.map((category) => ({ value: category.slug, label: category.name })),
      ),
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
        networks.map((network) => ({ value: network.slug, label: network.name })),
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
  ]

  return (
    <div className="container route-page">
      <Seo
        title={searchInput.trim() ? `Program results for "${searchInput.trim()}"` : 'Affiliate Programs'}
        description={description}
        path="/programs"
        canonicalPath="/programs"
        jsonLd={schema}
      />
      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <p className="route-kicker">Programs Directory</p>
        <h1>Compare all affiliate programs in one place.</h1>
        <p className="one-line-desktop">
          Review payout structure, cookie window, and whether a program is routed via network or managed
          directly by the brand.
        </p>
        {query ? (
          <div className="program-search-summary">
            <p>
              Showing {totalMatches} result{totalMatches === 1 ? '' : 's'} for <strong>"{query}"</strong>
            </p>
            <Link to="/programs" className="inline-link">
              Clear search
            </Link>
          </div>
        ) : null}
      </header>

      <ListControls
        searchValue={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value)
          setPage(1)
        }}
        searchPlaceholder="Search programs by brand, network, payout, or commission"
        sortValue={sortBy}
        onSortChange={(value) => {
          setSortBy(value)
          setPage(1)
        }}
        sortOptions={[
          { value: 'recent_desc', label: 'Newest first' },
          { value: 'epc_desc', label: 'Highest EPC' },
          { value: 'cookie_desc', label: 'Longest cookie' },
          { value: 'approval_asc', label: 'Fastest approval' },
          { value: 'commission_desc', label: 'Highest commission value' },
          { value: 'name_asc', label: 'Name A-Z' },
        ]}
        filters={filters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={paged.totalItems ? paged.endIndex - paged.startIndex + 1 : 0}
        totalCount={totalMatches}
      />

      {!totalMatches ? (
        <section className="empty-state reveal" style={{ '--delay': '0.06s' }}>
          <h1>No matches</h1>
          <p>Try a different keyword or browse all programs.</p>
          <Link to="/programs">View all programs</Link>
        </section>
      ) : null}

      {!!networkPrograms.length && (
        <section className="route-section">
          <h2>Network Programs</h2>
          <div className={viewMode === 'list' ? 'program-grid program-grid-list' : 'program-grid'}>
            {networkPrograms.map((program, index) => {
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

      {!!inhousePrograms.length && (
        <section className="route-section">
          <h2>In-House Programs</h2>
          <div className={viewMode === 'list' ? 'program-grid program-grid-list' : 'program-grid'}>
            {inhousePrograms.map((program, index) => {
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

      <PaginationControls
        currentPage={paged.currentPage}
        totalPages={paged.totalPages}
        onPageChange={setPage}
      />
    </div>
  )
}

export default ProgramsPage
