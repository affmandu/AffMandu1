import { isSupabaseConfigured, supabase } from './supabaseClient.js'
import { toSafeExternalUrl } from './validation.js'

export const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() || ''

export async function trackAffiliateApplyClick({
  program,
  brand,
  network,
  destinationUrl,
  placement = 'program_page_cta',
}) {
  const safeDestinationUrl = toSafeExternalUrl(destinationUrl)

  if (!program || !safeDestinationUrl) {
    return
  }

  try {
    if (GA_MEASUREMENT_ID && typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'affiliate_apply_click', {
        send_to: GA_MEASUREMENT_ID,
        program_slug: program.slug,
        program_name: program.name,
        brand_slug: brand?.slug || undefined,
        brand_name: brand?.name || undefined,
        network_slug: network?.slug || undefined,
        network_name: network?.name || undefined,
        placement,
      })
    }
  } catch {
    // Ignore analytics failures.
  }

  if (!isSupabaseConfigured || !supabase) {
    return
  }

  try {
    await supabase.from('affiliate_click_events').insert({
      event_type: 'program_apply',
      program_slug: program.slug,
      brand_slug: brand?.slug || null,
      network_slug: network?.slug || null,
      destination_url: safeDestinationUrl,
      source_path: typeof window !== 'undefined' ? window.location.pathname : null,
      placement,
      referrer: typeof document !== 'undefined' ? document.referrer || null : null,
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent || null : null,
    })
  } catch {
    // Do not block navigation/apply flow if tracking fails.
  }
}
