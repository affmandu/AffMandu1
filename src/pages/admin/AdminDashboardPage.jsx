import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  Building2,
  Clock3,
  Download,
  FolderTree,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  MousePointerClick,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react'
import DataState from '../../components/DataState.jsx'
import Seo from '../../components/Seo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useDirectory } from '../../context/DirectoryContext.jsx'
import { supabase } from '../../lib/supabaseClient.js'
import {
  normalizeDomainInput,
  toSafeExternalUrl,
  validateBrandPayload,
  validateCategoryPayload,
  validateNetworkPayload,
  validateProgramPayload,
} from '../../lib/validation.js'

const emptyCategoryForm = {
  slug: '',
  name: '',
  description: '',
  accent: '#ff6b2c',
  seoTitle: '',
  seoDescription: '',
}

const emptyNetworkForm = {
  slug: '',
  name: '',
  website: '',
  description: '',
  payoutWindow: '',
  avgApproval: '',
  supportLevel: '',
  seoTitle: '',
  seoDescription: '',
}

const emptyBrandForm = {
  slug: '',
  name: '',
  shortCode: '',
  location: '',
  domain: '',
  networkSlug: '',
  summary: '',
  seoTitle: '',
  seoDescription: '',
}

const emptyProgramForm = {
  slug: '',
  name: '',
  brandSlug: '',
  categorySlug: '',
  status: 'draft',
  type: 'network',
  networkSlug: '',
  commission: '',
  payoutModel: '',
  cookieDays: 30,
  approvalTime: '',
  epc: '',
  affiliateLink: '',
  seoTitle: '',
  seoDescription: '',
}

const dashboardTabs = {
  categories: {
    label: 'Categories',
    singular: 'Category',
    icon: FolderTree,
    helper: 'Organize discoverability and SEO niches.',
  },
  networks: {
    label: 'Networks',
    singular: 'Network',
    icon: Share2,
    helper: 'Manage affiliate network metadata and website links.',
  },
  brands: {
    label: 'Brands',
    singular: 'Brand',
    icon: Building2,
    helper: 'Control brand-level profiles and relationships.',
  },
  programs: {
    label: 'Programs',
    singular: 'Program',
    icon: Sparkles,
    helper: 'Manage commissions, cookies, and apply links.',
  },
}

const includesQuery = (values, query) => {
  if (!query) {
    return true
  }

  const normalized = query.toLowerCase()
  return values.filter(Boolean).some((value) => value.toLowerCase().includes(normalized))
}

const normalizeLookupValue = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')

const findBestEntityMatch = (collection, rawValue, fields = ['name', 'slug']) => {
  const target = normalizeLookupValue(rawValue)

  if (!target) {
    return null
  }

  const exact = collection.find((item) => fields.some((field) => normalizeLookupValue(item[field]) === target))
  if (exact) {
    return exact
  }

  const partialMatches = collection.filter((item) =>
    fields.some((field) => {
      const candidate = normalizeLookupValue(item[field])
      return candidate && (candidate.includes(target) || target.includes(candidate))
    }),
  )

  return partialMatches.length === 1 ? partialMatches[0] : null
}

function AdminDashboardPage() {
  const { user, signOut, isSupabaseConfigured } = useAuth()
  const {
    categories,
    networks,
    brands,
    allPrograms,
    loading,
    error,
    refresh,
    getBrand,
    getCategory,
    getNetwork,
  } = useDirectory()

  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm)
  const [networkForm, setNetworkForm] = useState(emptyNetworkForm)
  const [brandForm, setBrandForm] = useState(emptyBrandForm)
  const [programForm, setProgramForm] = useState(emptyProgramForm)

  const [editingCategorySlug, setEditingCategorySlug] = useState('')
  const [editingNetworkSlug, setEditingNetworkSlug] = useState('')
  const [editingBrandSlug, setEditingBrandSlug] = useState('')
  const [editingProgramSlug, setEditingProgramSlug] = useState('')

  const [status, setStatus] = useState({ tone: '', message: '' })
  const [activeTab, setActiveTab] = useState('programs')
  const [searchQuery, setSearchQuery] = useState('')
  const [analyticsLoading, setAnalyticsLoading] = useState(true)
  const [analyticsError, setAnalyticsError] = useState('')
  const [analyticsSummary, setAnalyticsSummary] = useState({
    totalApplyClicks: 0,
    clicksLast7Days: 0,
    clicksLast30Days: 0,
    lastClickAt: '',
    topPrograms: [],
  })
  const [communityLoading, setCommunityLoading] = useState(true)
  const [communityError, setCommunityError] = useState('')
  const [programSuggestions, setProgramSuggestions] = useState([])
  const [newsletterSignups, setNewsletterSignups] = useState([])
  const [updatingSuggestionId, setUpdatingSuggestionId] = useState('')
  const [communityNotice, setCommunityNotice] = useState('')

  const programsByBrandCount = useMemo(
    () =>
      allPrograms.reduce((collection, program) => {
        collection[program.brandSlug] = (collection[program.brandSlug] || 0) + 1
        return collection
      }, {}),
    [allPrograms],
  )

  const filteredCategories = useMemo(
    () =>
      categories.filter((category) =>
        includesQuery([category.name, category.slug, category.description], searchQuery),
      ),
    [categories, searchQuery],
  )

  const filteredNetworks = useMemo(
    () =>
      networks.filter((network) =>
        includesQuery(
          [
            network.name,
            network.slug,
            network.website,
            network.description,
            network.payoutWindow,
            network.avgApproval,
          ],
          searchQuery,
        ),
      ),
    [networks, searchQuery],
  )

  const filteredBrands = useMemo(
    () =>
      brands.filter((brand) =>
        includesQuery(
          [
            brand.name,
            brand.slug,
            brand.location,
            brand.domain,
            brand.summary,
            getNetwork(brand.networkSlug)?.name,
          ],
          searchQuery,
        ),
      ),
    [brands, searchQuery, getNetwork],
  )

  const filteredPrograms = useMemo(
    () =>
      allPrograms.filter((program) =>
        includesQuery(
          [
            program.name,
            program.slug,
            program.status,
            program.commission,
            program.payoutModel,
            program.approvalTime,
            program.epc,
            getBrand(program.brandSlug)?.name,
            getCategory(program.categorySlug)?.name,
            getNetwork(program.networkSlug)?.name,
          ],
          searchQuery,
        ),
      ),
    [allPrograms, searchQuery, getBrand, getCategory, getNetwork],
  )

  const setFailure = (message) => setStatus({ tone: 'error', message })
  const setSuccess = (message) => setStatus({ tone: 'success', message })

  const loadAnalytics = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setAnalyticsLoading(false)
      return
    }

    setAnalyticsLoading(true)
    setAnalyticsError('')

    const now = Date.now()
    const sevenDaysAgoIso = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString()
    const thirtyDaysAgoIso = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString()

    const [totalCountResult, last7CountResult, last30RowsResult] = await Promise.all([
      supabase
        .from('affiliate_click_events')
        .select('*', { count: 'exact', head: true })
        .eq('event_type', 'program_apply'),
      supabase
        .from('affiliate_click_events')
        .select('*', { count: 'exact', head: true })
        .eq('event_type', 'program_apply')
        .gte('created_at', sevenDaysAgoIso),
      supabase
        .from('affiliate_click_events')
        .select('program_slug, created_at')
        .eq('event_type', 'program_apply')
        .gte('created_at', thirtyDaysAgoIso)
        .order('created_at', { ascending: false })
        .limit(5000),
    ])

    const combinedError = totalCountResult.error || last7CountResult.error || last30RowsResult.error

    if (combinedError) {
      setAnalyticsError(combinedError.message)
      setAnalyticsSummary({
        totalApplyClicks: 0,
        clicksLast7Days: 0,
        clicksLast30Days: 0,
        lastClickAt: '',
        topPrograms: [],
      })
      setAnalyticsLoading(false)
      return
    }

    const rows = last30RowsResult.data || []
    const programMap = new Map(allPrograms.map((program) => [program.slug, program]))
    const clickByProgram = rows.reduce((collection, row) => {
      const current = collection[row.program_slug] || {
        programSlug: row.program_slug,
        clicks: 0,
        lastClickAt: row.created_at,
      }

      current.clicks += 1

      if (!current.lastClickAt || new Date(row.created_at).getTime() > new Date(current.lastClickAt).getTime()) {
        current.lastClickAt = row.created_at
      }

      collection[row.program_slug] = current
      return collection
    }, {})

    const topPrograms = Object.values(clickByProgram)
      .map((item) => {
        const program = programMap.get(item.programSlug)

        if (!program) {
          return {
            ...item,
            programName: item.programSlug,
            brandName: 'Unknown brand',
            routeLabel: 'Unknown route',
          }
        }

        const brand = getBrand(program.brandSlug)
        const network = program.networkSlug ? getNetwork(program.networkSlug) : null

        return {
          ...item,
          programName: program.name,
          brandName: brand?.name || program.brandSlug,
          routeLabel: network ? `Via ${network.name}` : 'Direct / In-house',
        }
      })
      .sort((a, b) => b.clicks - a.clicks || a.programName.localeCompare(b.programName))
      .slice(0, 10)

    setAnalyticsSummary({
      totalApplyClicks: totalCountResult.count || 0,
      clicksLast7Days: last7CountResult.count || 0,
      clicksLast30Days: rows.length,
      lastClickAt: rows[0]?.created_at || '',
      topPrograms,
    })
    setAnalyticsLoading(false)
  }, [isSupabaseConfigured, allPrograms, getBrand, getNetwork])

  const loadCommunityInbox = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setCommunityLoading(false)
      return
    }

    setCommunityLoading(true)
    setCommunityError('')

    const [suggestionsResult, newsletterResult] = await Promise.all([
      supabase
        .from('program_suggestions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200),
      supabase
        .from('newsletter_signups')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5000),
    ])

    const combinedError = suggestionsResult.error || newsletterResult.error

    if (combinedError) {
      setCommunityError(combinedError.message)
      setProgramSuggestions([])
      setNewsletterSignups([])
      setCommunityLoading(false)
      return
    }

    setProgramSuggestions(suggestionsResult.data || [])
    setNewsletterSignups(newsletterResult.data || [])
    setCommunityLoading(false)
  }, [isSupabaseConfigured])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || loading) {
      return
    }

    const timerId = window.setTimeout(() => {
      void loadAnalytics()
    }, 0)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [isSupabaseConfigured, loading, loadAnalytics])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || loading) {
      return
    }

    const timerId = window.setTimeout(() => {
      void loadCommunityInbox()
    }, 0)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [isSupabaseConfigured, loading, loadCommunityInbox])

  if (!isSupabaseConfigured || !supabase) {
    return (
      <>
        <Seo title="Admin Panel" description="AffMandu admin dashboard." path="/admin" noindex />
        <DataState
          title="Supabase not configured"
          message="Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY before using admin panel."
        />
      </>
    )
  }

  if (loading) {
    return (
      <>
        <Seo title="Admin Panel" description="AffMandu admin dashboard." path="/admin" noindex />
        <DataState title="Loading admin data" message="Fetching categories, networks, brands, and programs." />
      </>
    )
  }

  if (error) {
    return (
      <>
        <Seo title="Admin Panel" description="AffMandu admin dashboard." path="/admin" noindex />
        <DataState title="Admin data load failed" message={error} actionLabel="Retry" onAction={refresh} />
      </>
    )
  }

  const handleRefreshAll = async () => {
    setCommunityNotice('')
    await Promise.all([refresh(), loadAnalytics(), loadCommunityInbox()])
  }

  const formatAnalyticsDate = (value) => {
    if (!value) {
      return 'No clicks yet'
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return value
    }

    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date)
  }

  const handleSuggestionStatusChange = async (suggestionId, nextStatus) => {
    setUpdatingSuggestionId(suggestionId)
    setCommunityNotice('')

    const { error: updateError } = await supabase
      .from('program_suggestions')
      .update({ review_status: nextStatus })
      .eq('id', suggestionId)

    if (updateError) {
      setCommunityNotice(updateError.message)
      setUpdatingSuggestionId('')
      return
    }

    setProgramSuggestions((current) =>
      current.map((item) => (item.id === suggestionId ? { ...item, review_status: nextStatus } : item)),
    )
    setCommunityNotice('Suggestion status updated.')
    setUpdatingSuggestionId('')
  }

  const escapeCsvCell = (value) => {
    const normalized = value == null ? '' : String(value)
    return `"${normalized.replaceAll('"', '""')}"`
  }

  const handleExportNewsletterCsv = () => {
    const rows = [
      ['email', 'frequency', 'signup_status', 'source_path', 'created_at'],
      ...newsletterSignups.map((row) => [
        row.email,
        row.frequency,
        row.signup_status,
        row.source_path,
        row.created_at,
      ]),
    ]

    const csv = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `newsletter-signups-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }

  const handleCreateProgramFromSuggestion = (suggestion) => {
    const matchedBrand = findBestEntityMatch(brands, suggestion.brand_name, ['name', 'slug'])
    const matchedCategory = findBestEntityMatch(categories, suggestion.category_name, ['name', 'slug'])
    const matchedNetwork = findBestEntityMatch(networks, suggestion.network_name, ['name', 'slug', 'website'])

    const networkText = String(suggestion.network_name || '').toLowerCase()
    const looksDirectRoute = /in[-\s]?house|direct/.test(networkText)
    const inferredType = matchedNetwork
      ? 'network'
      : suggestion.network_name && !looksDirectRoute
        ? 'network'
        : 'inhouse'

    setActiveTab('programs')
    setSearchQuery('')
    setEditingProgramSlug('')
    setProgramForm({
      ...emptyProgramForm,
      name: suggestion.program_name || '',
      brandSlug: matchedBrand?.slug || '',
      categorySlug: matchedCategory?.slug || '',
      status: 'draft',
      type: inferredType,
      networkSlug: inferredType === 'network' ? matchedNetwork?.slug || '' : '',
      affiliateLink: suggestion.program_url || '',
    })

    const unresolved = []
    if (suggestion.brand_name && !matchedBrand) unresolved.push(`brand "${suggestion.brand_name}"`)
    if (suggestion.category_name && !matchedCategory) unresolved.push(`category "${suggestion.category_name}"`)
    if (suggestion.network_name && inferredType === 'network' && !matchedNetwork) {
      unresolved.push(`network "${suggestion.network_name}"`)
    }

    setStatus({
      tone: 'success',
      message: unresolved.length
        ? `Program form prefilled from suggestion. Please review and select ${unresolved.join(', ')}.`
        : 'Program form prefilled from suggestion.',
    })
  }

  const handleCategorySubmit = async (event) => {
    event.preventDefault()

    const payload = {
      slug: categoryForm.slug.trim(),
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim(),
      accent: categoryForm.accent.trim(),
      seo_title: categoryForm.seoTitle.trim() || null,
      seo_description: categoryForm.seoDescription.trim() || null,
    }

    const validationError = validateCategoryPayload(payload)
    if (validationError) {
      setFailure(validationError)
      return
    }

    const query = editingCategorySlug
      ? supabase.from('categories').update(payload).eq('slug', editingCategorySlug)
      : supabase.from('categories').insert(payload)

    const { error: queryError } = await query

    if (queryError) {
      setFailure(queryError.message)
      return
    }

    setCategoryForm(emptyCategoryForm)
    setEditingCategorySlug('')
    await refresh()
    setSuccess(editingCategorySlug ? 'Category updated.' : 'Category created.')
  }

  const handleCategoryEdit = (category) => {
    setCategoryForm({
      slug: category.slug,
      name: category.name,
      description: category.description,
      accent: category.accent,
      seoTitle: category.seoTitle || '',
      seoDescription: category.seoDescription || '',
    })
    setEditingCategorySlug(category.slug)
  }

  const handleCategoryDelete = async (slug) => {
    const confirmed = window.confirm('Delete this category? Linked programs will also be removed.')

    if (!confirmed) {
      return
    }

    const { error: queryError } = await supabase.from('categories').delete().eq('slug', slug)

    if (queryError) {
      setFailure(queryError.message)
      return
    }

    if (editingCategorySlug === slug) {
      setCategoryForm(emptyCategoryForm)
      setEditingCategorySlug('')
    }

    await refresh()
    setSuccess('Category deleted.')
  }

  const handleNetworkSubmit = async (event) => {
    event.preventDefault()

    const normalizedWebsite = toSafeExternalUrl(networkForm.website.trim(), { allowBareDomain: true })
    const payload = {
      slug: networkForm.slug.trim(),
      name: networkForm.name.trim(),
      website: normalizedWebsite || networkForm.website.trim(),
      description: networkForm.description.trim(),
      payout_window: networkForm.payoutWindow.trim(),
      avg_approval: networkForm.avgApproval.trim(),
      support_level: networkForm.supportLevel.trim(),
      seo_title: networkForm.seoTitle.trim() || null,
      seo_description: networkForm.seoDescription.trim() || null,
    }

    const validationError = validateNetworkPayload(payload)
    if (validationError) {
      setFailure(validationError)
      return
    }

    const query = editingNetworkSlug
      ? supabase.from('networks').update(payload).eq('slug', editingNetworkSlug)
      : supabase.from('networks').insert(payload)

    const { error: queryError } = await query

    if (queryError) {
      setFailure(queryError.message)
      return
    }

    setNetworkForm(emptyNetworkForm)
    setEditingNetworkSlug('')
    await refresh()
    setSuccess(editingNetworkSlug ? 'Network updated.' : 'Network created.')
  }

  const handleNetworkEdit = (network) => {
    setNetworkForm({
      slug: network.slug,
      name: network.name,
      website: network.website,
      description: network.description || '',
      payoutWindow: network.payoutWindow,
      avgApproval: network.avgApproval,
      supportLevel: network.supportLevel,
      seoTitle: network.seoTitle || '',
      seoDescription: network.seoDescription || '',
    })
    setEditingNetworkSlug(network.slug)
  }

  const handleNetworkDelete = async (slug) => {
    const confirmed = window.confirm('Delete this network? Linked brands/programs will become direct (null network).')

    if (!confirmed) {
      return
    }

    const { error: queryError } = await supabase.from('networks').delete().eq('slug', slug)

    if (queryError) {
      setFailure(queryError.message)
      return
    }

    if (editingNetworkSlug === slug) {
      setNetworkForm(emptyNetworkForm)
      setEditingNetworkSlug('')
    }

    await refresh()
    setSuccess('Network deleted.')
  }

  const handleBrandSubmit = async (event) => {
    event.preventDefault()

    const normalizedDomain = normalizeDomainInput(brandForm.domain)
    const payload = {
      slug: brandForm.slug.trim(),
      name: brandForm.name.trim(),
      short_code: brandForm.shortCode.trim(),
      location: brandForm.location.trim(),
      domain: normalizedDomain || null,
      network_slug: brandForm.networkSlug || null,
      summary: brandForm.summary.trim(),
      seo_title: brandForm.seoTitle.trim() || null,
      seo_description: brandForm.seoDescription.trim() || null,
    }

    const validationError = validateBrandPayload(payload)
    if (validationError) {
      setFailure(validationError)
      return
    }

    const query = editingBrandSlug
      ? supabase.from('brands').update(payload).eq('slug', editingBrandSlug)
      : supabase.from('brands').insert(payload)

    const { error: queryError } = await query

    if (queryError) {
      setFailure(queryError.message)
      return
    }

    setBrandForm(emptyBrandForm)
    setEditingBrandSlug('')
    await refresh()
    setSuccess(editingBrandSlug ? 'Brand updated.' : 'Brand created.')
  }

  const handleBrandEdit = (brand) => {
    setBrandForm({
      slug: brand.slug,
      name: brand.name,
      shortCode: brand.shortCode,
      location: brand.location,
      domain: brand.domain || '',
      networkSlug: brand.networkSlug || '',
      summary: brand.summary,
      seoTitle: brand.seoTitle || '',
      seoDescription: brand.seoDescription || '',
    })
    setEditingBrandSlug(brand.slug)
  }

  const handleBrandDelete = async (slug) => {
    const confirmed = window.confirm('Delete this brand? Linked programs will also be removed.')

    if (!confirmed) {
      return
    }

    const { error: queryError } = await supabase.from('brands').delete().eq('slug', slug)

    if (queryError) {
      setFailure(queryError.message)
      return
    }

    if (editingBrandSlug === slug) {
      setBrandForm(emptyBrandForm)
      setEditingBrandSlug('')
    }

    await refresh()
    setSuccess('Brand deleted.')
  }

  const handleProgramSubmit = async (event) => {
    event.preventDefault()

    const normalizedAffiliateLink = toSafeExternalUrl(programForm.affiliateLink.trim())
    const payload = {
      slug: programForm.slug.trim(),
      name: programForm.name.trim(),
      brand_slug: programForm.brandSlug,
      category_slug: programForm.categorySlug,
      status: programForm.status,
      type: programForm.type,
      network_slug: programForm.type === 'network' ? programForm.networkSlug || null : null,
      commission: programForm.commission.trim(),
      payout_model: programForm.payoutModel.trim(),
      cookie_days: Number(programForm.cookieDays),
      approval_time: programForm.approvalTime.trim(),
      epc: programForm.epc.trim(),
      affiliate_link: normalizedAffiliateLink || (programForm.affiliateLink.trim() || null),
      seo_title: programForm.seoTitle.trim() || null,
      seo_description: programForm.seoDescription.trim() || null,
    }

    const validationError = validateProgramPayload(payload)
    if (validationError) {
      setFailure(validationError)
      return
    }

    const query = editingProgramSlug
      ? supabase.from('programs').update(payload).eq('slug', editingProgramSlug)
      : supabase.from('programs').insert(payload)

    const { error: queryError } = await query

    if (queryError) {
      setFailure(queryError.message)
      return
    }

    setProgramForm(emptyProgramForm)
    setEditingProgramSlug('')
    await refresh()
    setSuccess(editingProgramSlug ? 'Program updated.' : 'Program created.')
  }

  const handleProgramEdit = (program) => {
    setProgramForm({
      slug: program.slug,
      name: program.name,
      brandSlug: program.brandSlug,
      categorySlug: program.categorySlug,
      status: program.status || 'published',
      type: program.type,
      networkSlug: program.networkSlug || '',
      commission: program.commission,
      payoutModel: program.payoutModel,
      cookieDays: program.cookieDays,
      approvalTime: program.approvalTime,
      epc: program.epc,
      affiliateLink: program.affiliateLink || '',
      seoTitle: program.seoTitle || '',
      seoDescription: program.seoDescription || '',
    })
    setEditingProgramSlug(program.slug)
  }

  const handleProgramDelete = async (slug) => {
    const confirmed = window.confirm('Delete this program?')

    if (!confirmed) {
      return
    }

    const { error: queryError } = await supabase.from('programs').delete().eq('slug', slug)

    if (queryError) {
      setFailure(queryError.message)
      return
    }

    if (editingProgramSlug === slug) {
      setProgramForm(emptyProgramForm)
      setEditingProgramSlug('')
    }

    await refresh()
    setSuccess('Program deleted.')
  }

  const totalRecords = categories.length + networks.length + brands.length + allPrograms.length
  const activeMeta = dashboardTabs[activeTab]
  const activeRecords =
    activeTab === 'categories'
      ? filteredCategories
      : activeTab === 'networks'
        ? filteredNetworks
        : activeTab === 'brands'
          ? filteredBrands
          : filteredPrograms

  const activeTotal =
    activeTab === 'categories'
      ? categories.length
      : activeTab === 'networks'
        ? networks.length
      : activeTab === 'brands'
        ? brands.length
        : allPrograms.length

  const activeEditingSlug =
    activeTab === 'categories'
      ? editingCategorySlug
      : activeTab === 'networks'
        ? editingNetworkSlug
        : activeTab === 'brands'
          ? editingBrandSlug
          : editingProgramSlug

  const clearActiveEditor = () => {
    if (activeTab === 'categories') {
      setCategoryForm(emptyCategoryForm)
      setEditingCategorySlug('')
      return
    }

    if (activeTab === 'networks') {
      setNetworkForm(emptyNetworkForm)
      setEditingNetworkSlug('')
      return
    }

    if (activeTab === 'brands') {
      setBrandForm(emptyBrandForm)
      setEditingBrandSlug('')
      return
    }

    setProgramForm(emptyProgramForm)
    setEditingProgramSlug('')
  }

  const renderRecordList = () => {
    if (!activeRecords.length) {
      return (
        <div className="admin-list-empty">
          <p>No matches found.</p>
          <button type="button" className="admin-text-button" onClick={() => setSearchQuery('')}>
            Clear search
          </button>
        </div>
      )
    }

    if (activeTab === 'categories') {
      return filteredCategories.map((category) => (
        <article
          key={category.slug}
          className={
            editingCategorySlug === category.slug
              ? 'admin-record-item admin-record-item-active'
              : 'admin-record-item'
          }
        >
          <div className="admin-record-main">
            <h3>{category.name}</h3>
            <p>{category.description}</p>
            <div className="admin-record-chip-row">
              <span className="admin-record-chip">{category.slug}</span>
              <span className="admin-record-chip">Accent {category.accent}</span>
            </div>
          </div>
          <div className="admin-item-actions">
            <button type="button" onClick={() => handleCategoryEdit(category)}>
              <Pencil size={14} /> Edit
            </button>
            <button type="button" onClick={() => handleCategoryDelete(category.slug)}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </article>
      ))
    }

    if (activeTab === 'networks') {
      return filteredNetworks.map((network) => (
        <article
          key={network.slug}
          className={
            editingNetworkSlug === network.slug
              ? 'admin-record-item admin-record-item-active'
              : 'admin-record-item'
          }
        >
          <div className="admin-record-main">
            <h3>{network.name}</h3>
            <p>{network.description}</p>
            <div className="admin-record-chip-row">
              <span className="admin-record-chip">{network.slug}</span>
              <span className="admin-record-chip">{network.payoutWindow}</span>
              <span className="admin-record-chip">{network.avgApproval}</span>
            </div>
          </div>
          <div className="admin-item-actions">
            <button type="button" onClick={() => handleNetworkEdit(network)}>
              <Pencil size={14} /> Edit
            </button>
            <button type="button" onClick={() => handleNetworkDelete(network.slug)}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </article>
      ))
    }

    if (activeTab === 'brands') {
      return filteredBrands.map((brand) => (
        <article
          key={brand.slug}
          className={
            editingBrandSlug === brand.slug ? 'admin-record-item admin-record-item-active' : 'admin-record-item'
          }
        >
          <div className="admin-record-main">
            <h3>{brand.name}</h3>
            <p>{brand.summary}</p>
            <div className="admin-record-chip-row">
              <span className="admin-record-chip">{brand.slug}</span>
              <span className="admin-record-chip">{brand.location}</span>
              <span className="admin-record-chip">
                {brand.networkSlug ? `Network: ${getNetwork(brand.networkSlug)?.name || brand.networkSlug}` : 'In-house'}
              </span>
              <span className="admin-record-chip">{programsByBrandCount[brand.slug] || 0} programs</span>
            </div>
          </div>
          <div className="admin-item-actions">
            <button type="button" onClick={() => handleBrandEdit(brand)}>
              <Pencil size={14} /> Edit
            </button>
            <button type="button" onClick={() => handleBrandDelete(brand.slug)}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </article>
      ))
    }

    return filteredPrograms.map((program) => (
      <article
        key={program.slug}
        className={
          editingProgramSlug === program.slug ? 'admin-record-item admin-record-item-active' : 'admin-record-item'
        }
      >
        <div className="admin-record-main">
          <h3>{program.name}</h3>
          <p>{program.commission}</p>
          <div className="admin-record-chip-row">
            <span className="admin-record-chip">{program.slug}</span>
            <span className="admin-record-chip">{getBrand(program.brandSlug)?.name || program.brandSlug}</span>
            <span className="admin-record-chip">{getCategory(program.categorySlug)?.name || program.categorySlug}</span>
            <span className="admin-record-chip">{program.status === 'draft' ? 'Draft' : 'Published'}</span>
            <span className="admin-record-chip">
              {program.type === 'network'
                ? `Network: ${getNetwork(program.networkSlug)?.name || program.networkSlug}`
                : 'In-house'}
            </span>
          </div>
        </div>
        <div className="admin-item-actions">
          <button type="button" onClick={() => handleProgramEdit(program)}>
            <Pencil size={14} /> Edit
          </button>
          <button type="button" onClick={() => handleProgramDelete(program.slug)}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </article>
    ))
  }

  const renderEditorForm = () => {
    if (activeTab === 'categories') {
      return (
        <form className="admin-form admin-form-modern" onSubmit={handleCategorySubmit}>
          <h3>{editingCategorySlug ? 'Edit category' : 'Create category'}</h3>
          <label htmlFor="category-slug">Slug</label>
          <input
            id="category-slug"
            value={categoryForm.slug}
            onChange={(event) => setCategoryForm((current) => ({ ...current, slug: event.target.value }))}
            required
          />
          <label htmlFor="category-name">Name</label>
          <input
            id="category-name"
            value={categoryForm.name}
            onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))}
            required
          />
          <label htmlFor="category-description">Description</label>
          <textarea
            id="category-description"
            value={categoryForm.description}
            onChange={(event) => setCategoryForm((current) => ({ ...current, description: event.target.value }))}
            rows={4}
            required
          />
          <label htmlFor="category-accent">Accent color</label>
          <input
            id="category-accent"
            value={categoryForm.accent}
            onChange={(event) => setCategoryForm((current) => ({ ...current, accent: event.target.value }))}
            required
          />
          <label htmlFor="category-seo-title">SEO title (optional)</label>
          <input
            id="category-seo-title"
            value={categoryForm.seoTitle}
            onChange={(event) => setCategoryForm((current) => ({ ...current, seoTitle: event.target.value }))}
            placeholder="Best SaaS Affiliate Programs (2026)"
          />
          <label htmlFor="category-seo-description">SEO description (optional)</label>
          <textarea
            id="category-seo-description"
            value={categoryForm.seoDescription}
            onChange={(event) => setCategoryForm((current) => ({ ...current, seoDescription: event.target.value }))}
            rows={3}
            placeholder="Short description for search engines."
          />
          <div className="admin-form-actions">
            <button type="submit" className="cta-button">
              {editingCategorySlug ? 'Update category' : 'Create category'}
            </button>
            {editingCategorySlug ? (
              <button type="button" className="admin-secondary-button" onClick={clearActiveEditor}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      )
    }

    if (activeTab === 'networks') {
      return (
        <form className="admin-form admin-form-modern" onSubmit={handleNetworkSubmit}>
          <h3>{editingNetworkSlug ? 'Edit network' : 'Create network'}</h3>
          <label htmlFor="network-slug">Slug</label>
          <input
            id="network-slug"
            value={networkForm.slug}
            onChange={(event) => setNetworkForm((current) => ({ ...current, slug: event.target.value }))}
            required
          />
          <label htmlFor="network-name">Name</label>
          <input
            id="network-name"
            value={networkForm.name}
            onChange={(event) => setNetworkForm((current) => ({ ...current, name: event.target.value }))}
            required
          />
          <label htmlFor="network-website">Website</label>
          <input
            id="network-website"
            value={networkForm.website}
            onChange={(event) => setNetworkForm((current) => ({ ...current, website: event.target.value }))}
            required
          />
          <label htmlFor="network-description">Description</label>
          <textarea
            id="network-description"
            value={networkForm.description}
            onChange={(event) => setNetworkForm((current) => ({ ...current, description: event.target.value }))}
            rows={3}
            required
          />
          <label htmlFor="network-payout">Payout window</label>
          <input
            id="network-payout"
            value={networkForm.payoutWindow}
            onChange={(event) => setNetworkForm((current) => ({ ...current, payoutWindow: event.target.value }))}
            required
          />
          <label htmlFor="network-approval">Average approval</label>
          <input
            id="network-approval"
            value={networkForm.avgApproval}
            onChange={(event) => setNetworkForm((current) => ({ ...current, avgApproval: event.target.value }))}
            required
          />
          <label htmlFor="network-support">Support level</label>
          <textarea
            id="network-support"
            value={networkForm.supportLevel}
            onChange={(event) => setNetworkForm((current) => ({ ...current, supportLevel: event.target.value }))}
            rows={3}
            required
          />
          <label htmlFor="network-seo-title">SEO title (optional)</label>
          <input
            id="network-seo-title"
            value={networkForm.seoTitle}
            onChange={(event) => setNetworkForm((current) => ({ ...current, seoTitle: event.target.value }))}
            placeholder="Impact Affiliate Network Programs"
          />
          <label htmlFor="network-seo-description">SEO description (optional)</label>
          <textarea
            id="network-seo-description"
            value={networkForm.seoDescription}
            onChange={(event) => setNetworkForm((current) => ({ ...current, seoDescription: event.target.value }))}
            rows={3}
            placeholder="Short description for search engines."
          />
          <div className="admin-form-actions">
            <button type="submit" className="cta-button">
              {editingNetworkSlug ? 'Update network' : 'Create network'}
            </button>
            {editingNetworkSlug ? (
              <button type="button" className="admin-secondary-button" onClick={clearActiveEditor}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      )
    }

    if (activeTab === 'brands') {
      return (
        <form className="admin-form admin-form-modern" onSubmit={handleBrandSubmit}>
          <h3>{editingBrandSlug ? 'Edit brand' : 'Create brand'}</h3>
          <label htmlFor="brand-slug">Slug</label>
          <input
            id="brand-slug"
            value={brandForm.slug}
            onChange={(event) => setBrandForm((current) => ({ ...current, slug: event.target.value }))}
            required
          />
          <label htmlFor="brand-name">Name</label>
          <input
            id="brand-name"
            value={brandForm.name}
            onChange={(event) => setBrandForm((current) => ({ ...current, name: event.target.value }))}
            required
          />
          <label htmlFor="brand-short">Short code</label>
          <input
            id="brand-short"
            value={brandForm.shortCode}
            onChange={(event) => setBrandForm((current) => ({ ...current, shortCode: event.target.value }))}
            required
          />
          <label htmlFor="brand-location">Location</label>
          <input
            id="brand-location"
            value={brandForm.location}
            onChange={(event) => setBrandForm((current) => ({ ...current, location: event.target.value }))}
            required
          />
          <label htmlFor="brand-domain">Domain (for Brandfetch logo)</label>
          <input
            id="brand-domain"
            value={brandForm.domain}
            onChange={(event) => setBrandForm((current) => ({ ...current, domain: event.target.value }))}
            placeholder="example.com"
          />
          <label htmlFor="brand-network">Network (optional)</label>
          <select
            id="brand-network"
            value={brandForm.networkSlug}
            onChange={(event) => setBrandForm((current) => ({ ...current, networkSlug: event.target.value }))}
          >
            <option value="">No network (in-house)</option>
            {networks.map((network) => (
              <option key={network.slug} value={network.slug}>
                {network.name}
              </option>
            ))}
          </select>
          <label htmlFor="brand-summary">Summary</label>
          <textarea
            id="brand-summary"
            value={brandForm.summary}
            onChange={(event) => setBrandForm((current) => ({ ...current, summary: event.target.value }))}
            rows={4}
            required
          />
          <label htmlFor="brand-seo-title">SEO title (optional)</label>
          <input
            id="brand-seo-title"
            value={brandForm.seoTitle}
            onChange={(event) => setBrandForm((current) => ({ ...current, seoTitle: event.target.value }))}
            placeholder="HubSpot Affiliate Program Details"
          />
          <label htmlFor="brand-seo-description">SEO description (optional)</label>
          <textarea
            id="brand-seo-description"
            value={brandForm.seoDescription}
            onChange={(event) => setBrandForm((current) => ({ ...current, seoDescription: event.target.value }))}
            rows={3}
            placeholder="Short description for search engines."
          />
          <div className="admin-form-actions">
            <button type="submit" className="cta-button">
              {editingBrandSlug ? 'Update brand' : 'Create brand'}
            </button>
            {editingBrandSlug ? (
              <button type="button" className="admin-secondary-button" onClick={clearActiveEditor}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      )
    }

    return (
      <form className="admin-form admin-form-modern" onSubmit={handleProgramSubmit}>
        <h3>{editingProgramSlug ? 'Edit program' : 'Create program'}</h3>
        <label htmlFor="program-slug">Slug</label>
        <input
          id="program-slug"
          value={programForm.slug}
          onChange={(event) => setProgramForm((current) => ({ ...current, slug: event.target.value }))}
          required
        />
        <label htmlFor="program-name">Name</label>
        <input
          id="program-name"
          value={programForm.name}
          onChange={(event) => setProgramForm((current) => ({ ...current, name: event.target.value }))}
          required
        />
        <label htmlFor="program-brand">Brand</label>
        <select
          id="program-brand"
          value={programForm.brandSlug}
          onChange={(event) => setProgramForm((current) => ({ ...current, brandSlug: event.target.value }))}
          required
        >
          <option value="">Select brand</option>
          {brands.map((brand) => (
            <option key={brand.slug} value={brand.slug}>
              {brand.name}
            </option>
          ))}
        </select>
        <label htmlFor="program-category">Category</label>
        <select
          id="program-category"
          value={programForm.categorySlug}
          onChange={(event) => setProgramForm((current) => ({ ...current, categorySlug: event.target.value }))}
          required
        >
          <option value="">Select category</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <label htmlFor="program-status">Status</label>
        <select
          id="program-status"
          value={programForm.status}
          onChange={(event) => setProgramForm((current) => ({ ...current, status: event.target.value }))}
          required
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <label htmlFor="program-type">Program type</label>
        <select
          id="program-type"
          value={programForm.type}
          onChange={(event) =>
            setProgramForm((current) => ({
              ...current,
              type: event.target.value,
              networkSlug: event.target.value === 'inhouse' ? '' : current.networkSlug,
            }))
          }
          required
        >
          <option value="network">Network</option>
          <option value="inhouse">In-house</option>
        </select>
        <label htmlFor="program-network">Network</label>
        <select
          id="program-network"
          value={programForm.networkSlug}
          onChange={(event) => setProgramForm((current) => ({ ...current, networkSlug: event.target.value }))}
          disabled={programForm.type === 'inhouse'}
        >
          <option value="">{programForm.type === 'inhouse' ? 'Not required' : 'Select network'}</option>
          {networks.map((network) => (
            <option key={network.slug} value={network.slug}>
              {network.name}
            </option>
          ))}
        </select>
        <label htmlFor="program-commission">Commission</label>
        <input
          id="program-commission"
          value={programForm.commission}
          onChange={(event) => setProgramForm((current) => ({ ...current, commission: event.target.value }))}
          required
        />
        <label htmlFor="program-payout-model">Payout model</label>
        <input
          id="program-payout-model"
          value={programForm.payoutModel}
          onChange={(event) => setProgramForm((current) => ({ ...current, payoutModel: event.target.value }))}
          required
        />
        <label htmlFor="program-cookie-days">Cookie days</label>
        <input
          id="program-cookie-days"
          type="number"
          min={1}
          value={programForm.cookieDays}
          onChange={(event) => setProgramForm((current) => ({ ...current, cookieDays: event.target.value }))}
          required
        />
        <label htmlFor="program-approval-time">Approval time</label>
        <input
          id="program-approval-time"
          value={programForm.approvalTime}
          onChange={(event) => setProgramForm((current) => ({ ...current, approvalTime: event.target.value }))}
          required
        />
        <label htmlFor="program-epc">EPC</label>
        <input
          id="program-epc"
          value={programForm.epc}
          onChange={(event) => setProgramForm((current) => ({ ...current, epc: event.target.value }))}
          required
        />
        <label htmlFor="program-affiliate-link">Affiliate link (optional)</label>
        <input
          id="program-affiliate-link"
          value={programForm.affiliateLink}
          onChange={(event) => setProgramForm((current) => ({ ...current, affiliateLink: event.target.value }))}
          placeholder="https://..."
        />
        <label htmlFor="program-seo-title">SEO title (optional)</label>
        <input
          id="program-seo-title"
          value={programForm.seoTitle}
          onChange={(event) => setProgramForm((current) => ({ ...current, seoTitle: event.target.value }))}
          placeholder="Notion Affiliate Program Commission and Cookie"
        />
        <label htmlFor="program-seo-description">SEO description (optional)</label>
        <textarea
          id="program-seo-description"
          value={programForm.seoDescription}
          onChange={(event) => setProgramForm((current) => ({ ...current, seoDescription: event.target.value }))}
          rows={3}
          placeholder="Short description for search engines."
        />
        <div className="admin-form-actions">
          <button type="submit" className="cta-button">
            {editingProgramSlug ? 'Update program' : 'Create program'}
          </button>
          {editingProgramSlug ? (
            <button type="button" className="admin-secondary-button" onClick={clearActiveEditor}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    )
  }

  return (
    <div className="container route-page admin-dashboard-page">
      <Seo title="Admin Panel" description="Manage categories, networks, brands, and programs." path="/admin" noindex />
      <section className="admin-shell reveal" style={{ '--delay': '0.04s' }}>
        <header className="admin-dashboard-hero">
          <div>
            <p className="route-kicker">
              <LayoutDashboard size={14} /> Admin Workspace
            </p>
            <h1>Directory Control Center</h1>
            <p>Signed in as {user?.email}</p>
          </div>
          <div className="admin-header-actions">
            <button type="button" className="admin-secondary-button" onClick={handleRefreshAll}>
              <RefreshCw size={14} /> Refresh
            </button>
            <button type="button" className="admin-secondary-button" onClick={signOut}>
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </header>

        <div className="admin-metric-grid">
          <article className="admin-metric-card">
            <h3>Total Records</h3>
            <strong>{totalRecords}</strong>
            <p>Across categories, networks, brands, and programs.</p>
          </article>
          <article className="admin-metric-card">
            <h3>Programs</h3>
            <strong>{allPrograms.length}</strong>
            <p>Includes draft and published network/in-house offers.</p>
          </article>
          <article className="admin-metric-card">
            <h3>Brands</h3>
            <strong>{brands.length}</strong>
            <p>Profiles with logos, domains, and summaries.</p>
          </article>
          <article className="admin-metric-card">
            <h3>Networks</h3>
            <strong>{networks.length}</strong>
            <p>Payout windows and approval baselines tracked.</p>
          </article>
        </div>

        <section className="admin-section admin-analytics-section">
          <div className="admin-pane-head">
            <div>
              <h2>
                <BarChart3 size={16} /> Admin Analytics
              </h2>
              <p>Top clicked programs based on Apply Now / apply-route CTA clicks.</p>
            </div>
            <div className="admin-pane-head-side">
              <span>Last click: {formatAnalyticsDate(analyticsSummary.lastClickAt)}</span>
            </div>
          </div>

          <div className="admin-analytics-grid">
            <article className="admin-metric-card admin-analytics-card">
              <h3>Total Apply Clicks</h3>
              <strong>{analyticsSummary.totalApplyClicks}</strong>
              <p>All tracked program apply CTA clicks.</p>
            </article>
            <article className="admin-metric-card admin-analytics-card">
              <h3>Last 7 Days</h3>
              <strong>{analyticsSummary.clicksLast7Days}</strong>
              <p>Short-term intent signal for current demand.</p>
            </article>
            <article className="admin-metric-card admin-analytics-card">
              <h3>Last 30 Days (loaded)</h3>
              <strong>{analyticsSummary.clicksLast30Days}</strong>
              <p>Basis for top-program ranking below.</p>
            </article>
          </div>

          {analyticsLoading ? (
            <div className="admin-list-empty">
              <p>Loading analytics...</p>
            </div>
          ) : analyticsError ? (
            <div className="admin-list-empty">
              <p>{analyticsError}</p>
              <button type="button" className="admin-text-button" onClick={loadAnalytics}>
                Retry analytics load
              </button>
            </div>
          ) : !analyticsSummary.topPrograms.length ? (
            <div className="admin-list-empty">
              <p>No apply clicks tracked yet.</p>
              <p className="admin-inline-note">Clicks will appear after users use program apply CTAs.</p>
            </div>
          ) : (
            <div className="admin-analytics-list modern-scroll">
              {analyticsSummary.topPrograms.map((item, index) => (
                <article key={item.programSlug} className="admin-analytics-item">
                  <div className="admin-analytics-rank">{String(index + 1).padStart(2, '0')}</div>
                  <div className="admin-analytics-main">
                    <h3>{item.programName}</h3>
                    <p>
                      {item.brandName} • {item.routeLabel}
                    </p>
                    <div className="admin-record-chip-row">
                      <span className="admin-record-chip">{item.programSlug}</span>
                      <span className="admin-record-chip">
                        <Clock3 size={12} /> {formatAnalyticsDate(item.lastClickAt)}
                      </span>
                    </div>
                  </div>
                  <div className="admin-analytics-clicks">
                    <span>
                      <MousePointerClick size={14} /> Clicks
                    </span>
                    <strong>{item.clicks}</strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="admin-section admin-community-section">
          <div className="admin-pane-head">
            <div>
              <h2>
                <Inbox size={16} /> Community Inbox
              </h2>
              <p>Review incoming program suggestions and export newsletter signups.</p>
            </div>
            <div className="admin-pane-head-side">
              <span>{programSuggestions.length} suggestions loaded</span>
              <span>{newsletterSignups.length} newsletter signups</span>
            </div>
          </div>

          <div className="admin-community-grid">
            <section className="admin-community-card">
              <div className="admin-community-card-head">
                <h3>Program Suggestions</h3>
                <span>Recent submissions</span>
              </div>

              {communityLoading ? (
                <div className="admin-list-empty">
                  <p>Loading submissions...</p>
                </div>
              ) : communityError ? (
                <div className="admin-list-empty">
                  <p>{communityError}</p>
                  <button type="button" className="admin-text-button" onClick={loadCommunityInbox}>
                    Retry community load
                  </button>
                </div>
              ) : !programSuggestions.length ? (
                <div className="admin-list-empty">
                  <p>No program suggestions yet.</p>
                </div>
              ) : (
                <div className="admin-community-list modern-scroll">
                  {programSuggestions.map((suggestion) => (
                    <article key={suggestion.id} className="admin-community-item">
                      <div className="admin-record-main">
                        <h3>{suggestion.program_name}</h3>
                        <p>
                          {suggestion.brand_name || 'Unknown brand'}
                          {suggestion.network_name ? ` • ${suggestion.network_name}` : ''}
                          {suggestion.category_name ? ` • ${suggestion.category_name}` : ''}
                        </p>
                        <div className="admin-record-chip-row">
                          <span className="admin-record-chip">{suggestion.review_status}</span>
                          <span className="admin-record-chip">{formatAnalyticsDate(suggestion.created_at)}</span>
                          {suggestion.contact_email ? (
                            <span className="admin-record-chip">{suggestion.contact_email}</span>
                          ) : null}
                        </div>
                        {suggestion.program_url ? (
                          <p className="admin-community-url">
                            {toSafeExternalUrl(suggestion.program_url) ? (
                              <a
                                href={toSafeExternalUrl(suggestion.program_url)}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {suggestion.program_url}
                              </a>
                            ) : (
                              suggestion.program_url
                            )}
                          </p>
                        ) : null}
                        {suggestion.notes ? <p className="admin-community-notes">{suggestion.notes}</p> : null}
                      </div>

                      <div className="admin-community-actions">
                        <button
                          type="button"
                          className="admin-secondary-button"
                          onClick={() => handleCreateProgramFromSuggestion(suggestion)}
                        >
                          <Plus size={14} /> Create Program
                        </button>
                        <select
                          value={suggestion.review_status}
                          onChange={(event) => handleSuggestionStatusChange(suggestion.id, event.target.value)}
                          disabled={updatingSuggestionId === suggestion.id}
                        >
                          <option value="new">New</option>
                          <option value="reviewing">Reviewing</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="admin-community-card">
              <div className="admin-community-card-head">
                <h3>
                  <Mail size={15} /> Newsletter Signups
                </h3>
                <span>Export to CSV</span>
              </div>

              <div className="admin-metric-grid admin-community-metric-grid">
                <article className="admin-metric-card admin-analytics-card">
                  <h3>Total signups</h3>
                  <strong>{newsletterSignups.length}</strong>
                  <p>All records loaded for export.</p>
                </article>
                <article className="admin-metric-card admin-analytics-card">
                  <h3>Active</h3>
                  <strong>{newsletterSignups.filter((row) => row.signup_status === 'active').length}</strong>
                  <p>Current active newsletter subscribers.</p>
                </article>
              </div>

              <div className="admin-community-export-row">
                <button type="button" className="cta-button" onClick={handleExportNewsletterCsv}>
                  <Download size={14} /> Export newsletter_signups CSV
                </button>
                <p className="admin-inline-note">
                  Includes email, frequency, status, source path, and signup timestamp.
                </p>
              </div>

              {!!newsletterSignups.length && (
                <div className="admin-community-preview modern-scroll">
                  {newsletterSignups.slice(0, 8).map((row) => (
                    <article key={row.id} className="admin-community-preview-item">
                      <div>
                        <strong>{row.email}</strong>
                        <p>
                          {row.frequency} • {row.signup_status}
                        </p>
                      </div>
                      <span>{formatAnalyticsDate(row.created_at)}</span>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          {communityNotice ? <p className="admin-inline-note">{communityNotice}</p> : null}
        </section>

        <div className="admin-toolbar">
          <div className="admin-tab-row">
            {Object.entries(dashboardTabs).map(([key, tab]) => {
              const Icon = tab.icon
              const count =
                key === 'categories'
                  ? categories.length
                  : key === 'networks'
                    ? networks.length
                    : key === 'brands'
                      ? brands.length
                      : allPrograms.length

              return (
                <button
                  key={key}
                  type="button"
                  className={activeTab === key ? 'admin-tab-button admin-tab-button-active' : 'admin-tab-button'}
                  onClick={() => setActiveTab(key)}
                >
                  <Icon size={14} />
                  {tab.label}
                  <span>{count}</span>
                </button>
              )
            })}
          </div>
          <label className="admin-search-shell">
            <Search size={15} />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={`Search ${activeMeta.label.toLowerCase()}...`}
              aria-label={`Search ${activeMeta.label.toLowerCase()}`}
            />
          </label>
        </div>

        {status.message ? (
          <p
            className={
              status.tone === 'error' ? 'admin-status admin-status-error' : 'admin-status admin-status-success'
            }
          >
            {status.message}
          </p>
        ) : null}

        <div className="admin-workspace-grid">
          <section className="admin-section admin-records-pane">
            <div className="admin-pane-head">
              <div>
                <h2>{activeMeta.label}</h2>
                <p>{activeMeta.helper}</p>
              </div>
              <div className="admin-pane-head-side">
                <span>
                  Showing {activeRecords.length} of {activeTotal}
                </span>
                <button type="button" className="admin-secondary-button" onClick={clearActiveEditor}>
                  <Plus size={14} /> New {activeMeta.singular}
                </button>
              </div>
            </div>

            <div className="admin-list modern-scroll">{renderRecordList()}</div>
          </section>

          <section className="admin-section admin-editor-pane">
            <div className="admin-pane-head">
              <div>
                <h2>{activeEditingSlug ? 'Edit Record' : 'Create Record'}</h2>
                <p>{activeEditingSlug ? `Editing ${activeEditingSlug}` : `Add a new ${activeMeta.singular.toLowerCase()}.`}</p>
              </div>
            </div>
            {renderEditorForm()}
          </section>
        </div>
      </section>
    </div>
  )
}

export default AdminDashboardPage
