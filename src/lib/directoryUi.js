export const PAGE_SIZES = {
  programs: 12,
  networks: 9,
  brands: 9,
  categoriesIndex: 9,
  category: 12,
}

export const normalizeText = (value) => (value || '').toString().trim().toLowerCase()

export const matchesText = (values, query) => {
  const normalized = normalizeText(query)

  if (!normalized) {
    return true
  }

  return values.filter(Boolean).some((value) => normalizeText(value).includes(normalized))
}

const extractNumbers = (value) => {
  const matches = String(value || '').match(/\d+(?:\.\d+)?/g)
  return matches ? matches.map(Number) : []
}

export const parseFirstNumber = (value, fallback = 0) => {
  const [first] = extractNumbers(value)
  return Number.isFinite(first) ? first : fallback
}

export const parseAverageRange = (value, fallback = Number.POSITIVE_INFINITY) => {
  const nums = extractNumbers(value)

  if (!nums.length) {
    return fallback
  }

  if (nums.length === 1) {
    return nums[0]
  }

  return nums.reduce((sum, item) => sum + item, 0) / nums.length
}

export const parseEpcValue = (value) => parseFirstNumber(value, 0)
export const parseCommissionValue = (value) => parseFirstNumber(value, 0)
export const parseApprovalDays = (value) => parseAverageRange(value)
export const parsePayoutNetDays = (value) => parseFirstNumber(value, Number.POSITIVE_INFINITY)

export const compareStrings = (a, b) => String(a || '').localeCompare(String(b || ''), undefined, { sensitivity: 'base' })

export const clampPage = (page, totalPages) => {
  if (!totalPages) {
    return 1
  }

  return Math.min(Math.max(1, page), totalPages)
}

export const paginate = (items, page, pageSize) => {
  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const currentPage = clampPage(page, totalPages)
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize

  return {
    items: items.slice(start, end),
    currentPage,
    totalPages,
    totalItems,
    startIndex: totalItems ? start + 1 : 0,
    endIndex: Math.min(end, totalItems),
  }
}
