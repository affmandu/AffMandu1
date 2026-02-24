/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo } from 'react'
import { useQueries, useQueryClient } from '@tanstack/react-query'
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js'

const DirectoryContext = createContext(null)
const EMPTY_LIST = []

const getErrorMessage = (message) =>
  `${message} Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.`

const queryKeys = {
  categories: ['directory', 'categories'],
  networks: ['directory', 'networks'],
  brands: ['directory', 'brands'],
  programs: ['directory', 'programs'],
  featuredPrograms: ['directory', 'featured-programs'],
}

const DIRECTORY_COLUMNS = {
  categories: 'slug,name,description,accent,seo_title,seo_description',
  networks:
    'slug,name,website,description,payout_window,avg_approval,support_level,seo_title,seo_description',
  brands: 'slug,name,short_code,location,domain,network_slug,summary,seo_title,seo_description',
  programs:
    'slug,name,brand_slug,category_slug,status,type,network_slug,commission,payout_model,cookie_days,approval_time,epc,affiliate_link,seo_title,seo_description,created_at',
  featuredPrograms: 'program_slug',
}

const mapCategoryRow = (row) => ({
  slug: row.slug,
  name: row.name,
  description: row.description,
  accent: row.accent,
  seoTitle: row.seo_title,
  seoDescription: row.seo_description,
})

const mapNetworkRow = (row) => ({
  slug: row.slug,
  name: row.name,
  website: row.website,
  description: row.description,
  payoutWindow: row.payout_window,
  avgApproval: row.avg_approval,
  supportLevel: row.support_level,
  seoTitle: row.seo_title,
  seoDescription: row.seo_description,
})

const mapBrandRow = (row) => ({
  slug: row.slug,
  name: row.name,
  shortCode: row.short_code,
  location: row.location,
  domain: row.domain,
  networkSlug: row.network_slug,
  summary: row.summary,
  seoTitle: row.seo_title,
  seoDescription: row.seo_description,
})

const mapProgramRow = (row) => ({
  slug: row.slug,
  name: row.name,
  brandSlug: row.brand_slug,
  categorySlug: row.category_slug,
  type: row.type,
  networkSlug: row.network_slug,
  commission: row.commission,
  payoutModel: row.payout_model,
  cookieDays: row.cookie_days,
  approvalTime: row.approval_time,
  epc: row.epc,
  affiliateLink: row.affiliate_link,
  status: row.status || 'published',
  seoTitle: row.seo_title,
  seoDescription: row.seo_description,
  createdAt: row.created_at,
})

const fetchRows = async (builderFactory, mapper) => {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(getErrorMessage('Supabase is not configured.'))
  }

  const result = await builderFactory()

  if (result.error) {
    throw new Error(result.error.message)
  }

  return (result.data ?? []).map(mapper)
}

const fetchCategories = () =>
  fetchRows(
    () => supabase.from('categories').select(DIRECTORY_COLUMNS.categories).order('name'),
    mapCategoryRow,
  )

const fetchNetworks = () =>
  fetchRows(
    () => supabase.from('networks').select(DIRECTORY_COLUMNS.networks).order('name'),
    mapNetworkRow,
  )

const fetchBrands = () =>
  fetchRows(
    () => supabase.from('brands').select(DIRECTORY_COLUMNS.brands).order('name'),
    mapBrandRow,
  )

const fetchPrograms = () =>
  fetchRows(
    () =>
      supabase
        .from('programs')
        .select(DIRECTORY_COLUMNS.programs)
        .order('created_at', { ascending: false }),
    mapProgramRow,
  )

const fetchFeaturedProgramSlugs = async () => {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(getErrorMessage('Supabase is not configured.'))
  }

  const result = await supabase
    .from('featured_programs')
    .select(DIRECTORY_COLUMNS.featuredPrograms)
    .order('sort_order', { ascending: true })

  if (result.error) {
    throw new Error(result.error.message)
  }

  return (result.data ?? []).map((row) => row.program_slug)
}

export function DirectoryProvider({ children }) {
  const queryClient = useQueryClient()
  const enabled = isSupabaseConfigured && Boolean(supabase)

  const [categoriesQuery, networksQuery, brandsQuery, programsQuery, featuredQuery] = useQueries({
    queries: [
      { queryKey: queryKeys.categories, queryFn: fetchCategories, enabled },
      { queryKey: queryKeys.networks, queryFn: fetchNetworks, enabled },
      { queryKey: queryKeys.brands, queryFn: fetchBrands, enabled },
      { queryKey: queryKeys.programs, queryFn: fetchPrograms, enabled },
      { queryKey: queryKeys.featuredPrograms, queryFn: fetchFeaturedProgramSlugs, enabled },
    ],
  })

  const categories = categoriesQuery.data ?? EMPTY_LIST
  const networks = networksQuery.data ?? EMPTY_LIST
  const brands = brandsQuery.data ?? EMPTY_LIST
  const allPrograms = programsQuery.data ?? EMPTY_LIST
  const programs = useMemo(
    () => allPrograms.filter((program) => (program.status || 'published') === 'published'),
    [allPrograms],
  )
  const featuredProgramSlugs = featuredQuery.data ?? EMPTY_LIST

  const loading = enabled
    ? [categoriesQuery, networksQuery, brandsQuery, programsQuery, featuredQuery].some(
        (query) => query.isPending || query.isLoading,
      )
    : false

  const queryError =
    categoriesQuery.error || networksQuery.error || brandsQuery.error || programsQuery.error || featuredQuery.error

  const error = !enabled
    ? getErrorMessage('Supabase is not configured.')
    : queryError
      ? queryError.message || 'Unable to load directory data.'
      : ''

  const refresh = useCallback(async () => {
    if (!enabled) {
      return
    }

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.categories }),
      queryClient.invalidateQueries({ queryKey: queryKeys.networks }),
      queryClient.invalidateQueries({ queryKey: queryKeys.brands }),
      queryClient.invalidateQueries({ queryKey: queryKeys.programs }),
      queryClient.invalidateQueries({ queryKey: queryKeys.featuredPrograms }),
    ])
  }, [enabled, queryClient])

  const categoriesBySlug = useMemo(
    () =>
      categories.reduce((collection, category) => {
        collection[category.slug] = category
        return collection
      }, {}),
    [categories],
  )

  const networksBySlug = useMemo(
    () =>
      networks.reduce((collection, network) => {
        collection[network.slug] = network
        return collection
      }, {}),
    [networks],
  )

  const brandsBySlug = useMemo(
    () =>
      brands.reduce((collection, brand) => {
        collection[brand.slug] = brand
        return collection
      }, {}),
    [brands],
  )

  const programsBySlug = useMemo(
    () =>
      programs.reduce((collection, program) => {
        collection[program.slug] = program
        return collection
      }, {}),
    [programs],
  )

  const allProgramsBySlug = useMemo(
    () =>
      allPrograms.reduce((collection, program) => {
        collection[program.slug] = program
        return collection
      }, {}),
    [allPrograms],
  )

  const getCategory = useCallback((slug) => categoriesBySlug[slug], [categoriesBySlug])
  const getNetwork = useCallback((slug) => networksBySlug[slug], [networksBySlug])
  const getBrand = useCallback((slug) => brandsBySlug[slug], [brandsBySlug])
  const getProgram = useCallback((slug) => programsBySlug[slug], [programsBySlug])
  const getAnyProgram = useCallback((slug) => allProgramsBySlug[slug], [allProgramsBySlug])

  const getProgramsByCategory = useCallback(
    (categorySlug) => programs.filter((program) => program.categorySlug === categorySlug),
    [programs],
  )

  const getProgramsByBrand = useCallback(
    (brandSlug) => programs.filter((program) => program.brandSlug === brandSlug),
    [programs],
  )

  const getProgramsByNetwork = useCallback(
    (networkSlug) => programs.filter((program) => program.networkSlug === networkSlug),
    [programs],
  )

  const getFeaturedPrograms = useCallback(() => {
    if (featuredProgramSlugs.length) {
      return featuredProgramSlugs.map((slug) => programsBySlug[slug]).filter(Boolean)
    }

    return programs.slice(0, 6)
  }, [featuredProgramSlugs, programs, programsBySlug])

  const getCategoryProgramCount = useCallback(
    (categorySlug) => programs.filter((program) => program.categorySlug === categorySlug).length,
    [programs],
  )

  const totals = useMemo(
    () => ({
      programs: programs.length,
      networks: networks.length,
      brands: brands.length,
    }),
    [programs.length, networks.length, brands.length],
  )

  const value = useMemo(
    () => ({
      categories,
      networks,
      brands,
      programs,
      allPrograms,
      featuredProgramSlugs,
      loading,
      error,
      refresh,
      totals,
      getCategory,
      getNetwork,
      getBrand,
      getProgram,
      getAnyProgram,
      getProgramsByCategory,
      getProgramsByBrand,
      getProgramsByNetwork,
      getFeaturedPrograms,
      getCategoryProgramCount,
    }),
    [
      categories,
      networks,
      brands,
      programs,
      allPrograms,
      featuredProgramSlugs,
      loading,
      error,
      refresh,
      totals,
      getCategory,
      getNetwork,
      getBrand,
      getProgram,
      getAnyProgram,
      getProgramsByCategory,
      getProgramsByBrand,
      getProgramsByNetwork,
      getFeaturedPrograms,
      getCategoryProgramCount,
    ],
  )

  return <DirectoryContext.Provider value={value}>{children}</DirectoryContext.Provider>
}

export const useDirectory = () => {
  const context = useContext(DirectoryContext)

  if (!context) {
    throw new Error('useDirectory must be used within DirectoryProvider.')
  }

  return context
}
