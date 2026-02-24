import { LayoutGrid, List, Search, SlidersHorizontal } from 'lucide-react'

function ListControls({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  sortValue,
  onSortChange,
  sortOptions,
  filters = [],
  resultCount,
  totalCount,
  viewMode = '',
  onViewModeChange,
  viewOptions,
}) {
  const resolvedViewOptions =
    viewOptions ||
    [
      { value: 'grid', label: 'Grid', icon: LayoutGrid },
      { value: 'list', label: 'List', icon: List },
    ]

  return (
    <section className="list-controls reveal" style={{ '--delay': '0.05s' }}>
      <div className="list-controls-top">
        <label className="list-search-shell">
          <Search size={16} />
          <input
            type="search"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
        </label>

        <div className="list-sort-shell">
          <SlidersHorizontal size={15} />
          <span>Sort</span>
          <select value={sortValue} onChange={(event) => onSortChange(event.target.value)}>
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {viewMode && typeof onViewModeChange === 'function' ? (
          <div className="list-view-toggle" role="tablist" aria-label="View mode">
            {resolvedViewOptions.map((option) => {
              const Icon = option.icon || (option.value === 'list' ? List : LayoutGrid)
              const isActive = option.value === viewMode

              return (
                <button
                  key={option.value}
                  type="button"
                  className={isActive ? 'list-view-toggle-btn is-active' : 'list-view-toggle-btn'}
                  onClick={() => onViewModeChange(option.value)}
                  role="tab"
                  aria-selected={isActive}
                  title={option.label}
                >
                  <Icon size={14} />
                  <span>{option.label}</span>
                </button>
              )
            })}
          </div>
        ) : null}
      </div>

      {!!filters.length && (
        <div className="list-filter-row">
          {filters.map((filter) => (
            <label key={filter.key} className="list-filter-item">
              <span>{filter.label}</span>
              <select value={filter.value} onChange={(event) => filter.onChange(event.target.value)}>
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}

      <div className="list-controls-summary">
        <p>
          Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong>
        </p>
      </div>
    </section>
  )
}

export default ListControls
