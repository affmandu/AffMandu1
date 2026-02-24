import { useMemo, useState } from 'react'
import NetworkCard from '../components/NetworkCard.jsx'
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
  parsePayoutNetDays,
} from '../lib/directoryUi.js'
import { makeCollectionSchema } from '../lib/structuredData.js'

function NetworksPage() {
  const { networks, getProgramsByNetwork } = useDirectory()
  const [searchInput, setSearchInput] = useState('')
  const [sortBy, setSortBy] = useState('programs_desc')
  const [statusFilter, setStatusFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [page, setPage] = useState(1)
  const description =
    'Browse affiliate networks, compare payout windows and approval speed, and open each network page to view listed programs.'
  const schema = makeCollectionSchema({
    name: 'Affiliate Networks Directory',
    description,
    path: '/networks',
    itemPaths: networks.map((network) => `/network/${network.slug}`),
  })
  const enrichedNetworks = useMemo(
    () =>
      networks.map((network) => ({
        ...network,
        programCount: getProgramsByNetwork(network.slug).length,
      })),
    [networks, getProgramsByNetwork],
  )

  const filteredNetworks = useMemo(() => {
    const next = enrichedNetworks.filter((network) => {
      const matchesSearch = matchesText(
        [network.name, network.slug, network.website, network.description, network.supportLevel],
        searchInput,
      )
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? network.programCount > 0 : network.programCount === 0)

      return matchesSearch && matchesStatus
    })

    return [...next].sort((a, b) => {
      switch (sortBy) {
        case 'name_asc':
          return compareStrings(a.name, b.name)
        case 'approval_asc':
          return parseApprovalDays(a.avgApproval) - parseApprovalDays(b.avgApproval)
        case 'payout_asc':
          return parsePayoutNetDays(a.payoutWindow) - parsePayoutNetDays(b.payoutWindow)
        case 'programs_desc':
        default:
          return b.programCount - a.programCount || compareStrings(a.name, b.name)
      }
    })
  }, [enrichedNetworks, searchInput, statusFilter, sortBy])

  const pagedNetworks = paginate(filteredNetworks, page, PAGE_SIZES.networks)

  return (
    <div className="container route-page">
      <Seo title="Affiliate Networks" description={description} path="/networks" jsonLd={schema} />
      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <p className="route-kicker">Network Directory</p>
        <h1>Affiliate networks in AffMandu</h1>
        <p className="one-line-desktop">
          Open any network to see its details, payout info, and the programs currently listed under it.
        </p>
      </header>

      <ListControls
        searchValue={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value)
          setPage(1)
        }}
        searchPlaceholder="Search networks by name, website, or description"
        sortValue={sortBy}
        onSortChange={(value) => {
          setSortBy(value)
          setPage(1)
        }}
        sortOptions={[
          { value: 'programs_desc', label: 'Most programs' },
          { value: 'approval_asc', label: 'Fastest approval' },
          { value: 'payout_asc', label: 'Fastest payout window' },
          { value: 'name_asc', label: 'Name A-Z' },
        ]}
        filters={[
          {
            key: 'status',
            label: 'Status',
            value: statusFilter,
            onChange: (value) => {
              setStatusFilter(value)
              setPage(1)
            },
            options: [
              { value: 'all', label: 'All networks' },
              { value: 'active', label: 'Has programs' },
              { value: 'empty', label: 'No programs yet' },
            ],
          },
        ]}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={pagedNetworks.totalItems ? pagedNetworks.endIndex - pagedNetworks.startIndex + 1 : 0}
        totalCount={filteredNetworks.length}
      />

      <section className="route-section">
        <div className={viewMode === 'list' ? 'network-grid network-grid-list' : 'network-grid'}>
          {pagedNetworks.items.map((network, index) => (
            <NetworkCard
              key={network.slug}
              network={network}
              programCount={network.programCount}
              style={{ '--delay': `${0.04 * index}s` }}
            />
          ))}
        </div>
      </section>

      <PaginationControls
        currentPage={pagedNetworks.currentPage}
        totalPages={pagedNetworks.totalPages}
        onPageChange={setPage}
      />
    </div>
  )
}

export default NetworksPage
