import { useMemo, useState } from 'react'
import BrandCard from '../components/BrandCard.jsx'
import ListControls from '../components/ListControls.jsx'
import PaginationControls from '../components/PaginationControls.jsx'
import Seo from '../components/Seo.jsx'
import { useDirectory } from '../context/DirectoryContext.jsx'
import { PAGE_SIZES, compareStrings, matchesText, paginate } from '../lib/directoryUi.js'
import { makeCollectionSchema } from '../lib/structuredData.js'

function BrandsPage() {
  const { brands, getNetwork, getProgramsByBrand } = useDirectory()
  const [searchInput, setSearchInput] = useState('')
  const [sortBy, setSortBy] = useState('programs_desc')
  const [routeFilter, setRouteFilter] = useState('all')
  const [networkFilter, setNetworkFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [page, setPage] = useState(1)
  const description =
    'Explore brands with affiliate programs, including direct in-house offers and programs managed through affiliate networks.'
  const schema = makeCollectionSchema({
    name: 'Affiliate Brands Directory',
    description,
    path: '/brands',
    itemPaths: brands.map((brand) => `/brand/${brand.slug}`),
  })
  const enrichedBrands = useMemo(
    () =>
      brands.map((brand) => {
        const programsForBrand = getProgramsByBrand(brand.slug)
        return {
          ...brand,
          programCount: programsForBrand.length,
          primaryProgram: programsForBrand.length === 1 ? programsForBrand[0] : null,
          targetPath:
            programsForBrand.length === 1 ? `/program/${programsForBrand[0].slug}` : `/brand/${brand.slug}`,
        }
      }),
    [brands, getProgramsByBrand],
  )

  const filteredBrands = useMemo(() => {
    const next = enrichedBrands.filter((brand) => {
      const network = brand.networkSlug ? getNetwork(brand.networkSlug) : null
      const matchesSearch = matchesText(
        [brand.name, brand.slug, brand.location, brand.domain, brand.summary, network?.name],
        searchInput,
      )
      const matchesRoute =
        routeFilter === 'all' ||
        (routeFilter === 'inhouse' ? !brand.networkSlug : Boolean(brand.networkSlug))
      const matchesNetwork =
        networkFilter === 'all' ||
        (networkFilter === 'inhouse' ? !brand.networkSlug : brand.networkSlug === networkFilter)

      return matchesSearch && matchesRoute && matchesNetwork
    })

    return [...next].sort((a, b) => {
      switch (sortBy) {
        case 'name_asc':
          return compareStrings(a.name, b.name)
        case 'location_asc':
          return compareStrings(a.location, b.location)
        case 'programs_desc':
        default:
          return b.programCount - a.programCount || compareStrings(a.name, b.name)
      }
    })
  }, [enrichedBrands, getNetwork, searchInput, routeFilter, networkFilter, sortBy])

  const pagedBrands = paginate(filteredBrands, page, PAGE_SIZES.brands)

  return (
    <div className="container route-page">
      <Seo title="Affiliate Brands" description={description} path="/brands" jsonLd={schema} />
      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <p className="route-kicker">Brands Directory</p>
        <h1>Browse brands with program-first navigation.</h1>
        <p>
          If a brand has only one affiliate offer, this page links you directly to that program to avoid extra
          clicks.
        </p>
      </header>

      <ListControls
        searchValue={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value)
          setPage(1)
        }}
        searchPlaceholder="Search brands by name, location, domain, or network"
        sortValue={sortBy}
        onSortChange={(value) => {
          setSortBy(value)
          setPage(1)
        }}
        sortOptions={[
          { value: 'programs_desc', label: 'Most programs' },
          { value: 'name_asc', label: 'Name A-Z' },
          { value: 'location_asc', label: 'Location A-Z' },
        ]}
        filters={[
          {
            key: 'route',
            label: 'Route',
            value: routeFilter,
            onChange: (value) => {
              setRouteFilter(value)
              setPage(1)
            },
            options: [
              { value: 'all', label: 'All brands' },
              { value: 'network', label: 'Network-listed' },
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
            options: [{ value: 'all', label: 'All networks' }, { value: 'inhouse', label: 'Direct / In-house' }].concat(
              [...new Map(brands.filter((brand) => brand.networkSlug).map((brand) => [brand.networkSlug, getNetwork(brand.networkSlug)])).values()]
                .filter(Boolean)
                .sort((a, b) => compareStrings(a.name, b.name))
                .map((network) => ({ value: network.slug, label: network.name })),
            ),
          },
        ]}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={pagedBrands.totalItems ? pagedBrands.endIndex - pagedBrands.startIndex + 1 : 0}
        totalCount={filteredBrands.length}
      />

      <section className="route-section">
        <div className={viewMode === 'list' ? 'brand-grid brand-grid-list' : 'brand-grid'}>
          {pagedBrands.items.map((brand, index) => {
            return (
              <BrandCard
                key={brand.slug}
                brand={brand}
                network={brand.networkSlug ? getNetwork(brand.networkSlug) : null}
                programCount={brand.programCount}
                primaryProgram={brand.primaryProgram}
                targetPath={brand.targetPath}
                style={{ '--delay': `${0.04 * index}s` }}
              />
            )
          })}
        </div>
      </section>

      <PaginationControls
        currentPage={pagedBrands.currentPage}
        totalPages={pagedBrands.totalPages}
        onPageChange={setPage}
      />
    </div>
  )
}

export default BrandsPage
