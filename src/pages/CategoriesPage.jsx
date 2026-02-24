import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CategoryTile from '../components/CategoryTile.jsx'
import ListControls from '../components/ListControls.jsx'
import PaginationControls from '../components/PaginationControls.jsx'
import ProgramCard from '../components/ProgramCard.jsx'
import Seo from '../components/Seo.jsx'
import { useDirectory } from '../context/DirectoryContext.jsx'
import { PAGE_SIZES, compareStrings, matchesText, paginate } from '../lib/directoryUi.js'
import { makeCollectionSchema } from '../lib/structuredData.js'

function CategoriesPage() {
  const { categories, programs, getBrand, getNetwork, getCategoryProgramCount } = useDirectory()
  const [searchInput, setSearchInput] = useState('')
  const [sortBy, setSortBy] = useState('programs_desc')
  const [statusFilter, setStatusFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [page, setPage] = useState(1)
  const latestPrograms = [...programs].slice(0, 6)
  const description =
    'Explore affiliate program categories by niche and compare offers across SaaS, creator tools, finance, ecommerce, security, and travel.'
  const schema = makeCollectionSchema({
    name: 'Affiliate Program Categories',
    description,
    path: '/categories',
    itemPaths: categories.map((category) => `/category/${category.slug}`),
  })
  const enrichedCategories = useMemo(
    () =>
      categories.map((category) => ({
        ...category,
        programCount: getCategoryProgramCount(category.slug),
      })),
    [categories, getCategoryProgramCount],
  )
  const filteredCategories = useMemo(() => {
    const next = enrichedCategories.filter((category) => {
      const matchesSearch = matchesText([category.name, category.slug, category.description], searchInput)
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? category.programCount > 0 : category.programCount === 0)

      return matchesSearch && matchesStatus
    })

    return [...next].sort((a, b) => {
      switch (sortBy) {
        case 'name_asc':
          return compareStrings(a.name, b.name)
        case 'name_desc':
          return compareStrings(b.name, a.name)
        case 'programs_desc':
        default:
          return b.programCount - a.programCount || compareStrings(a.name, b.name)
      }
    })
  }, [enrichedCategories, searchInput, statusFilter, sortBy])
  const pagedCategories = paginate(filteredCategories, page, PAGE_SIZES.categoriesIndex)

  return (
    <div className="container route-page">
      <Seo title="Affiliate Categories" description={description} path="/categories" jsonLd={schema} />
      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <p className="route-kicker">Category Directory</p>
        <h1>Affiliate categories for every growth channel.</h1>
        <p className="one-line-desktop">
          Explore niches, compare payout structures, and jump to specific brand or program pages with one
          click.
        </p>
      </header>

      <ListControls
        searchValue={searchInput}
        onSearchChange={(value) => {
          setSearchInput(value)
          setPage(1)
        }}
        searchPlaceholder="Search categories by niche or description"
        sortValue={sortBy}
        onSortChange={(value) => {
          setSortBy(value)
          setPage(1)
        }}
        sortOptions={[
          { value: 'programs_desc', label: 'Most programs' },
          { value: 'name_asc', label: 'Name A-Z' },
          { value: 'name_desc', label: 'Name Z-A' },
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
              { value: 'all', label: 'All categories' },
              { value: 'active', label: 'Has programs' },
              { value: 'empty', label: 'No programs yet' },
            ],
          },
        ]}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={pagedCategories.totalItems ? pagedCategories.endIndex - pagedCategories.startIndex + 1 : 0}
        totalCount={filteredCategories.length}
      />

      <section className="route-section">
        <h2>All Categories</h2>
        <div className={viewMode === 'list' ? 'category-grid category-grid-list' : 'category-grid'}>
          {pagedCategories.items.map((category, index) => (
            <CategoryTile
              key={category.slug}
              category={category}
              programCount={category.programCount}
              style={{ '--delay': `${0.05 * index}s` }}
            />
          ))}
        </div>
      </section>

      {!filteredCategories.length ? (
        <section className="empty-state reveal" style={{ '--delay': '0.06s' }}>
          <h1>No matching categories</h1>
          <p>Try a different search term or reset the category filters.</p>
          <button
            type="button"
            className="empty-state-button"
            onClick={() => {
              setSearchInput('')
              setSortBy('programs_desc')
              setStatusFilter('all')
              setViewMode('grid')
              setPage(1)
            }}
          >
            Reset filters
          </button>
        </section>
      ) : null}

      <PaginationControls
        currentPage={pagedCategories.currentPage}
        totalPages={pagedCategories.totalPages}
        onPageChange={setPage}
      />

      <section className="route-section">
        <div className="section-head">
          <h2>Latest Programs Added</h2>
          <Link className="inline-link" to="/">
            Back to Home
          </Link>
        </div>
        <div className="program-grid">
          {latestPrograms.map((program, index) => {
            const brand = getBrand(program.brandSlug)
            const network = program.networkSlug ? getNetwork(program.networkSlug) : null

            if (!brand) {
              return null
            }

            return (
              <ProgramCard
                key={program.slug}
                compact
                program={program}
                brand={brand}
                network={network}
                style={{ '--delay': `${0.04 * index}s` }}
              />
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default CategoriesPage
