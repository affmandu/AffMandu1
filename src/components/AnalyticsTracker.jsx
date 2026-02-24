import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { GA_MEASUREMENT_ID } from '../lib/clickTracking.js'

const GA_SCRIPT_ID = 'ga4-gtag-script'

function ensureGoogleAnalyticsBootstrapped() {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || typeof document === 'undefined') {
    return
  }

  window.dataLayer = window.dataLayer || []
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments)
    }
  }

  if (!window.__affManduGaInitialized) {
    window.gtag('js', new Date())
    window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false })
    window.__affManduGaInitialized = true
  }

  if (!document.getElementById(GA_SCRIPT_ID)) {
    const script = document.createElement('script')
    script.id = GA_SCRIPT_ID
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`
    document.head.appendChild(script)
  }
}

function AnalyticsTracker() {
  const location = useLocation()

  useEffect(() => {
    if (!GA_MEASUREMENT_ID) {
      return
    }

    ensureGoogleAnalyticsBootstrapped()

    if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
      return
    }

    window.gtag('event', 'page_view', {
      send_to: GA_MEASUREMENT_ID,
      page_path: `${location.pathname}${location.search}${location.hash}`,
      page_location: window.location.href,
      page_title: document.title,
    })
  }, [location.pathname, location.search, location.hash])

  return null
}

export default AnalyticsTracker
