import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')
const publicDir = path.join(projectRoot, 'public')

const trimTrailingSlash = (value) => value.replace(/\/+$/, '')

const loadDotEnvFile = async (filePath) => {
  try {
    const content = await readFile(filePath, 'utf8')
    const lines = content.split('\n')

    lines.forEach((line) => {
      const cleaned = line.trim()

      if (!cleaned || cleaned.startsWith('#') || !cleaned.includes('=')) {
        return
      }

      const [key, ...rest] = cleaned.split('=')
      const value = rest.join('=').trim().replace(/^['"]|['"]$/g, '')

      if (!(key in process.env)) {
        process.env[key] = value
      }
    })
  } catch {
    // Optional .env files; ignore when missing.
  }
}

await loadDotEnvFile(path.join(projectRoot, '.env'))
await loadDotEnvFile(path.join(projectRoot, '.env.local'))

const siteUrl = trimTrailingSlash(process.env.VITE_SITE_URL || 'https://affmandu.com')
const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

const nowIso = new Date().toISOString()

const staticEntries = [
  { path: '/', priority: '1.0', changefreq: 'daily', lastmod: nowIso },
  { path: '/categories', priority: '0.9', changefreq: 'daily', lastmod: nowIso },
  { path: '/networks', priority: '0.9', changefreq: 'daily', lastmod: nowIso },
  { path: '/programs', priority: '0.9', changefreq: 'daily', lastmod: nowIso },
  { path: '/brands', priority: '0.7', changefreq: 'weekly', lastmod: nowIso },
  { path: '/about', priority: '0.5', changefreq: 'monthly', lastmod: nowIso },
  { path: '/contact', priority: '0.5', changefreq: 'monthly', lastmod: nowIso },
  { path: '/suggest-program', priority: '0.5', changefreq: 'monthly', lastmod: nowIso },
  { path: '/privacy-policy', priority: '0.4', changefreq: 'monthly', lastmod: nowIso },
  { path: '/terms-and-conditions', priority: '0.4', changefreq: 'monthly', lastmod: nowIso },
]

const dynamicConfigs = [
  { table: 'categories', prefix: '/category', priority: '0.8', changefreq: 'weekly' },
  { table: 'networks', prefix: '/network', priority: '0.8', changefreq: 'weekly' },
  { table: 'brands', prefix: '/brand', priority: '0.7', changefreq: 'weekly' },
  { table: 'programs', prefix: '/program', priority: '0.9', changefreq: 'weekly' },
]

const fetchDynamicEntries = async () => {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.log('[seo] Supabase env missing, creating static sitemap only.')
    return []
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const responses = await Promise.all(
      dynamicConfigs.map((config) => {
        let query = supabase.from(config.table).select('slug, created_at').order('created_at', { ascending: false })

        if (config.table === 'programs') {
          query = query.eq('status', 'published')
        }

        return query
      }),
    )

    return responses.flatMap((response, index) => {
      const config = dynamicConfigs[index]

      if (response.error) {
        console.warn(`[seo] Could not fetch ${config.table}: ${response.error.message}`)
        return []
      }

      return (response.data || []).map((record) => ({
        path: `${config.prefix}/${record.slug}`,
        priority: config.priority,
        changefreq: config.changefreq,
        lastmod: record.created_at || nowIso,
      }))
    })
  } catch (error) {
    console.warn(`[seo] Dynamic sitemap generation failed: ${error.message}`)
    return []
  }
}

const dedupeEntries = (entries) => {
  const seen = new Set()

  return entries.filter((entry) => {
    if (seen.has(entry.path)) {
      return false
    }

    seen.add(entry.path)
    return true
  })
}

const escapeXml = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

const buildSitemapXml = (entries) => {
  const urls = entries
    .map((entry) => {
      const loc = `${siteUrl}${entry.path}`
      const lastmod = new Date(entry.lastmod).toISOString()

      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        '  </url>',
      ].join('\n')
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

const buildRobotsTxt = () => `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nSitemap: ${siteUrl}/sitemap.xml\n`

const run = async () => {
  const dynamicEntries = await fetchDynamicEntries()
  const entries = dedupeEntries([...staticEntries, ...dynamicEntries])

  const sitemapXml = buildSitemapXml(entries)
  const robotsTxt = buildRobotsTxt()

  await writeFile(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8')
  await writeFile(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8')

  console.log(`[seo] Generated sitemap (${entries.length} URLs) and robots.txt`)
}

run().catch((error) => {
  console.error(`[seo] Failed to generate SEO files: ${error.message}`)
  process.exitCode = 1
})
