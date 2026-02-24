export const SITE_NAME = 'AffMandu'

const FALLBACK_SITE_URL = 'https://affmandu.com'

const trimTrailingSlash = (value) => value.replace(/\/+$/, '')

export const getSiteUrl = () => {
  const envSiteUrl = import.meta.env.VITE_SITE_URL

  if (envSiteUrl) {
    return trimTrailingSlash(envSiteUrl)
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    return trimTrailingSlash(window.location.origin)
  }

  return FALLBACK_SITE_URL
}

export const buildAbsoluteUrl = (path = '/') => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${getSiteUrl()}${normalizedPath}`
}

export const buildPageTitle = (title) => {
  if (!title) {
    return `${SITE_NAME} | Affiliate Programs Directory`
  }

  return `${title} | ${SITE_NAME}`
}

export const sanitizeDescription = (value, fallback) => {
  const source = value?.trim() || fallback
  return source.slice(0, 160)
}

export const toSlugPath = (prefix, slug) => `/${prefix}/${slug}`
