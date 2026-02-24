const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const HEX_COLOR_REGEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const DOMAIN_REGEX =
  /^(?=.{1,255}$)(?!-)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i

export const FIELD_LIMITS = {
  slug: 100,
  categoryName: 120,
  networkName: 120,
  brandName: 120,
  programName: 180,
  categoryDescription: 800,
  networkDescription: 1000,
  brandSummary: 1000,
  accent: 20,
  website: 2048,
  affiliateLink: 2048,
  domain: 255,
  shortCode: 20,
  location: 120,
  payoutWindow: 120,
  avgApproval: 120,
  supportLevel: 160,
  commission: 240,
  payoutModel: 120,
  approvalTime: 120,
  epc: 60,
  seoTitle: 160,
  seoDescription: 320,
  cookieDaysMax: 3650,
}

const hasValue = (value) => String(value ?? '').trim().length > 0

const exceedsLimit = (value, max) => String(value ?? '').length > max

const makeFieldLengthError = (label, max) => `${label} must be ${max} characters or fewer.`

export function isValidSlug(value) {
  return SLUG_REGEX.test(String(value ?? '').trim())
}

export function isValidHexColor(value) {
  return HEX_COLOR_REGEX.test(String(value ?? '').trim())
}

export function isValidDomain(value) {
  return DOMAIN_REGEX.test(String(value ?? '').trim())
}

export function normalizeDomainInput(value) {
  const raw = String(value ?? '').trim()
  if (!raw) {
    return ''
  }

  const withoutProtocol = raw.replace(/^https?:\/\//i, '')
  const host = withoutProtocol.replace(/^www\./i, '').split('/')[0].toLowerCase()
  return host
}

export function toSafeExternalUrl(value, { allowBareDomain = false } = {}) {
  const raw = String(value ?? '').trim()
  if (!raw) {
    return ''
  }

  let candidate = raw
  if (allowBareDomain && !/^[a-z][a-z0-9+.-]*:/i.test(candidate)) {
    candidate = `https://${candidate}`
  }

  try {
    const url = new URL(candidate)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return ''
    }
    return url.toString()
  } catch {
    return ''
  }
}

function validateSeoFields(payload) {
  if (payload.seo_title && exceedsLimit(payload.seo_title, FIELD_LIMITS.seoTitle)) {
    return makeFieldLengthError('SEO title', FIELD_LIMITS.seoTitle)
  }

  if (payload.seo_description && exceedsLimit(payload.seo_description, FIELD_LIMITS.seoDescription)) {
    return makeFieldLengthError('SEO description', FIELD_LIMITS.seoDescription)
  }

  return ''
}

export function validateCategoryPayload(payload) {
  if (!hasValue(payload.slug) || !hasValue(payload.name) || !hasValue(payload.description) || !hasValue(payload.accent)) {
    return 'Category fields are required.'
  }

  if (!isValidSlug(payload.slug)) {
    return 'Category slug must use lowercase letters, numbers, and hyphens only.'
  }

  if (!isValidHexColor(payload.accent)) {
    return 'Category accent must be a valid hex color (for example, #ff6b2c).'
  }

  if (exceedsLimit(payload.slug, FIELD_LIMITS.slug)) return makeFieldLengthError('Category slug', FIELD_LIMITS.slug)
  if (exceedsLimit(payload.name, FIELD_LIMITS.categoryName)) return makeFieldLengthError('Category name', FIELD_LIMITS.categoryName)
  if (exceedsLimit(payload.description, FIELD_LIMITS.categoryDescription)) {
    return makeFieldLengthError('Category description', FIELD_LIMITS.categoryDescription)
  }
  if (exceedsLimit(payload.accent, FIELD_LIMITS.accent)) return makeFieldLengthError('Category accent', FIELD_LIMITS.accent)

  return validateSeoFields(payload)
}

export function validateNetworkPayload(payload) {
  if (
    !hasValue(payload.slug) ||
    !hasValue(payload.name) ||
    !hasValue(payload.website) ||
    !hasValue(payload.description) ||
    !hasValue(payload.payout_window) ||
    !hasValue(payload.avg_approval) ||
    !hasValue(payload.support_level)
  ) {
    return 'Network fields are required.'
  }

  if (!isValidSlug(payload.slug)) {
    return 'Network slug must use lowercase letters, numbers, and hyphens only.'
  }

  if (!toSafeExternalUrl(payload.website, { allowBareDomain: true })) {
    return 'Network website must be a valid http(s) URL.'
  }

  if (exceedsLimit(payload.slug, FIELD_LIMITS.slug)) return makeFieldLengthError('Network slug', FIELD_LIMITS.slug)
  if (exceedsLimit(payload.name, FIELD_LIMITS.networkName)) return makeFieldLengthError('Network name', FIELD_LIMITS.networkName)
  if (exceedsLimit(payload.website, FIELD_LIMITS.website)) return makeFieldLengthError('Network website', FIELD_LIMITS.website)
  if (exceedsLimit(payload.description, FIELD_LIMITS.networkDescription)) {
    return makeFieldLengthError('Network description', FIELD_LIMITS.networkDescription)
  }
  if (exceedsLimit(payload.payout_window, FIELD_LIMITS.payoutWindow)) {
    return makeFieldLengthError('Payout window', FIELD_LIMITS.payoutWindow)
  }
  if (exceedsLimit(payload.avg_approval, FIELD_LIMITS.avgApproval)) {
    return makeFieldLengthError('Average approval', FIELD_LIMITS.avgApproval)
  }
  if (exceedsLimit(payload.support_level, FIELD_LIMITS.supportLevel)) {
    return makeFieldLengthError('Support level', FIELD_LIMITS.supportLevel)
  }

  return validateSeoFields(payload)
}

export function validateBrandPayload(payload) {
  if (!hasValue(payload.slug) || !hasValue(payload.name) || !hasValue(payload.short_code) || !hasValue(payload.location) || !hasValue(payload.summary)) {
    return 'Brand fields are required.'
  }

  if (!isValidSlug(payload.slug)) {
    return 'Brand slug must use lowercase letters, numbers, and hyphens only.'
  }

  if (payload.domain && !isValidDomain(payload.domain)) {
    return 'Brand domain must be a valid domain (for example, example.com).'
  }

  if (exceedsLimit(payload.slug, FIELD_LIMITS.slug)) return makeFieldLengthError('Brand slug', FIELD_LIMITS.slug)
  if (exceedsLimit(payload.name, FIELD_LIMITS.brandName)) return makeFieldLengthError('Brand name', FIELD_LIMITS.brandName)
  if (exceedsLimit(payload.short_code, FIELD_LIMITS.shortCode)) return makeFieldLengthError('Brand short code', FIELD_LIMITS.shortCode)
  if (exceedsLimit(payload.location, FIELD_LIMITS.location)) return makeFieldLengthError('Brand location', FIELD_LIMITS.location)
  if (payload.domain && exceedsLimit(payload.domain, FIELD_LIMITS.domain)) return makeFieldLengthError('Brand domain', FIELD_LIMITS.domain)
  if (exceedsLimit(payload.summary, FIELD_LIMITS.brandSummary)) return makeFieldLengthError('Brand summary', FIELD_LIMITS.brandSummary)

  return validateSeoFields(payload)
}

export function validateProgramPayload(payload) {
  if (
    !hasValue(payload.slug) ||
    !hasValue(payload.name) ||
    !hasValue(payload.brand_slug) ||
    !hasValue(payload.category_slug) ||
    !hasValue(payload.commission) ||
    !hasValue(payload.payout_model) ||
    !hasValue(payload.approval_time) ||
    !hasValue(payload.epc)
  ) {
    return 'Program fields are required.'
  }

  if (!isValidSlug(payload.slug)) {
    return 'Program slug must use lowercase letters, numbers, and hyphens only.'
  }

  if (payload.type === 'network' && !hasValue(payload.network_slug)) {
    return 'Network programs must include a network.'
  }

  if (!Number.isInteger(payload.cookie_days) || payload.cookie_days <= 0) {
    return 'Cookie days must be a positive whole number.'
  }

  if (payload.cookie_days > FIELD_LIMITS.cookieDaysMax) {
    return `Cookie days must be ${FIELD_LIMITS.cookieDaysMax} or fewer.`
  }

  if (payload.affiliate_link && !toSafeExternalUrl(payload.affiliate_link)) {
    return 'Affiliate link must be a valid http(s) URL.'
  }

  if (exceedsLimit(payload.slug, FIELD_LIMITS.slug)) return makeFieldLengthError('Program slug', FIELD_LIMITS.slug)
  if (exceedsLimit(payload.name, FIELD_LIMITS.programName)) return makeFieldLengthError('Program name', FIELD_LIMITS.programName)
  if (exceedsLimit(payload.commission, FIELD_LIMITS.commission)) return makeFieldLengthError('Commission', FIELD_LIMITS.commission)
  if (exceedsLimit(payload.payout_model, FIELD_LIMITS.payoutModel)) return makeFieldLengthError('Payout model', FIELD_LIMITS.payoutModel)
  if (exceedsLimit(payload.approval_time, FIELD_LIMITS.approvalTime)) return makeFieldLengthError('Approval time', FIELD_LIMITS.approvalTime)
  if (exceedsLimit(payload.epc, FIELD_LIMITS.epc)) return makeFieldLengthError('EPC', FIELD_LIMITS.epc)
  if (payload.affiliate_link && exceedsLimit(payload.affiliate_link, FIELD_LIMITS.affiliateLink)) {
    return makeFieldLengthError('Affiliate link', FIELD_LIMITS.affiliateLink)
  }

  return validateSeoFields(payload)
}

export function validateStrongPassword(value) {
  const password = String(value ?? '')

  if (password.length < 12) {
    return 'Password must be at least 12 characters long.'
  }

  if (!/[a-z]/i.test(password)) {
    return 'Password must include at least one letter.'
  }

  if (!/\d/.test(password)) {
    return 'Password must include at least one number.'
  }

  return ''
}
