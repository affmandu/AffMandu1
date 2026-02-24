function PaginationControls({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return null
  }

  const pageNumbers = []
  const start = Math.max(1, currentPage - 1)
  const end = Math.min(totalPages, currentPage + 1)

  if (start > 1) {
    pageNumbers.push(1)
  }

  if (start > 2) {
    pageNumbers.push('ellipsis-left')
  }

  for (let page = start; page <= end; page += 1) {
    pageNumbers.push(page)
  }

  if (end < totalPages - 1) {
    pageNumbers.push('ellipsis-right')
  }

  if (end < totalPages) {
    pageNumbers.push(totalPages)
  }

  return (
    <div className="pagination-shell reveal" style={{ '--delay': '0.07s' }}>
      <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
        Prev
      </button>

      <div className="pagination-pages">
        {pageNumbers.map((item) =>
          typeof item === 'string' ? (
            <span key={item} className="pagination-ellipsis" aria-hidden="true">
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={item === currentPage ? 'pagination-page pagination-page-active' : 'pagination-page'}
              onClick={() => onPageChange(item)}
              aria-current={item === currentPage ? 'page' : undefined}
            >
              {item}
            </button>
          ),
        )}
      </div>

      <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}>
        Next
      </button>
    </div>
  )
}

export default PaginationControls
