import { useEffect } from 'react'
import { buildAbsoluteUrl, buildPageTitle, sanitizeDescription, SITE_NAME } from '../lib/seo.js'

const DEFAULT_DESCRIPTION =
  'AffMandu is an affiliate programs directory for discovering network-powered and in-house affiliate offers by brand, category, and payout model.'

const upsertMeta = (attribute, key, content) => {
  if (!content) {
    return
  }

  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`)

  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attribute, key)
    document.head.appendChild(tag)
  }

  tag.setAttribute('content', content)
}

const upsertLink = (rel, href) => {
  if (!href) {
    return
  }

  let tag = document.head.querySelector(`link[rel="${rel}"]`)

  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', rel)
    document.head.appendChild(tag)
  }

  tag.setAttribute('href', href)
}

const clearJsonLdScripts = () => {
  const scripts = document.head.querySelectorAll('script[data-seo-jsonld="true"]')
  scripts.forEach((script) => script.remove())
}

const appendJsonLdScripts = (payload) => {
  const records = Array.isArray(payload) ? payload : payload ? [payload] : []

  records.forEach((record) => {
    if (!record) {
      return
    }

    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.seoJsonld = 'true'
    script.textContent = JSON.stringify(record)
    document.head.appendChild(script)
  })
}

function Seo({
  title,
  description,
  path = '/',
  canonicalPath,
  type = 'website',
  image,
  noindex = false,
  jsonLd,
}) {
  useEffect(() => {
    const resolvedTitle = buildPageTitle(title)
    const resolvedDescription = sanitizeDescription(description, DEFAULT_DESCRIPTION)
    const resolvedPath = canonicalPath || path
    const absoluteUrl = buildAbsoluteUrl(resolvedPath)
    const absoluteImage = image ? (image.startsWith('http') ? image : buildAbsoluteUrl(image)) : ''

    document.title = resolvedTitle

    upsertMeta('name', 'description', resolvedDescription)
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    upsertMeta('property', 'og:site_name', SITE_NAME)
    upsertMeta('property', 'og:title', resolvedTitle)
    upsertMeta('property', 'og:description', resolvedDescription)
    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:url', absoluteUrl)
    upsertMeta('name', 'twitter:card', absoluteImage ? 'summary_large_image' : 'summary')
    upsertMeta('name', 'twitter:title', resolvedTitle)
    upsertMeta('name', 'twitter:description', resolvedDescription)

    if (absoluteImage) {
      upsertMeta('property', 'og:image', absoluteImage)
      upsertMeta('name', 'twitter:image', absoluteImage)
    }

    upsertLink('canonical', absoluteUrl)

    clearJsonLdScripts()
    appendJsonLdScripts(jsonLd)
  }, [title, description, path, canonicalPath, type, image, noindex, jsonLd])

  return null
}

export default Seo
