import { useEffect, useMemo, useState } from 'react'

const getDomainFromWebsite = (website) => {
  if (!website) {
    return ''
  }

  try {
    const normalized = website.startsWith('http://') || website.startsWith('https://') ? website : `https://${website}`
    return new URL(normalized).hostname.replace(/^www\./, '')
  } catch {
    return website.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
  }
}

function NetworkLogo({ network, size = 'md', className = '', useFallback = true }) {
  const [imageError, setImageError] = useState(false)
  const [sourceIndex, setSourceIndex] = useState(0)
  const clientId = import.meta.env.VITE_BRANDFETCH_CLIENT_ID

  const domain = useMemo(() => getDomainFromWebsite(network?.website), [network?.website])

  const logoCandidates = useMemo(() => {
    const normalized = domain?.toLowerCase()
    if (!normalized) {
      return []
    }

    const query = clientId ? `?c=${encodeURIComponent(clientId)}` : ''
    const encoded = encodeURIComponent(normalized)

    return [
      `https://cdn.brandfetch.io/domain/${encoded}${query}`,
      `https://cdn.brandfetch.io/${encoded}${query}`,
      `https://cdn.brandfetch.io/${encoded}/icon${query}`,
      `https://cdn.brandfetch.io/domain/${encoded}/icon${query}`,
    ]
  }, [domain, clientId])

  const logoUrl = logoCandidates[sourceIndex] || ''

  useEffect(() => {
    setImageError(false)
    setSourceIndex(0)
  }, [domain, clientId])

  const initials = (network?.name || 'NW')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const sizeClass =
    size === 'lg' ? 'brand-logo-lg' : size === 'sm' ? 'brand-logo-sm' : 'brand-logo-md'

  if (!logoUrl || imageError) {
    if (!useFallback) {
      return null
    }

    return (
      <div className={`brand-logo-fallback ${sizeClass} ${className}`.trim()} aria-hidden="true">
        {initials}
      </div>
    )
  }

  return (
    <div className={`brand-logo-shell ${sizeClass} ${className}`.trim()}>
      <img
        src={logoUrl}
        alt={`${network.name} logo`}
        loading="lazy"
        referrerPolicy="origin-when-cross-origin"
        onError={() => {
          if (sourceIndex < logoCandidates.length - 1) {
            setSourceIndex((value) => value + 1)
            return
          }
          setImageError(true)
        }}
      />
    </div>
  )
}

export default NetworkLogo
