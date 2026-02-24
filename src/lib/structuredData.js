import { buildAbsoluteUrl, SITE_NAME } from './seo.js'

export const makeWebsiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: buildAbsoluteUrl('/'),
  potentialAction: {
    '@type': 'SearchAction',
    target: `${buildAbsoluteUrl('/search')}?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
})

export const makeOrganizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: buildAbsoluteUrl('/'),
})

export const makeBreadcrumbSchema = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: buildAbsoluteUrl(item.path),
  })),
})

export const makeCollectionSchema = ({ name, description, path, itemPaths = [] }) => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name,
  description,
  url: buildAbsoluteUrl(path),
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: itemPaths.length,
    itemListElement: itemPaths.map((itemPath, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: buildAbsoluteUrl(itemPath),
    })),
  },
})
