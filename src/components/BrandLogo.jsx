import { useEffect, useMemo, useState } from 'react'
import { normalizeDomainInput } from '../lib/validation.js'

function BrandLogo({ brand, size = 'md', className = '', useMonogramFallback = true }) {
  const [imageError, setImageError] = useState(false)
  const [sourceIndex, setSourceIndex] = useState(0)

  const clientId = import.meta.env.VITE_BRANDFETCH_CLIENT_ID
  const brandDomain = useMemo(() => normalizeDomainInput(brand?.domain || ''), [brand?.domain])
  const logoCandidates = useMemo(() => {
    if (!brandDomain) {
      return []
    }

    const query = clientId ? `?c=${encodeURIComponent(clientId)}` : ''
    const encoded = encodeURIComponent(brandDomain)

    return [
      `https://cdn.brandfetch.io/domain/${encoded}${query}`,
      `https://cdn.brandfetch.io/${encoded}${query}`,
      `https://cdn.brandfetch.io/${encoded}/icon${query}`,
      `https://cdn.brandfetch.io/domain/${encoded}/icon${query}`,
    ]
  }, [brandDomain, clientId])

  const logoUrl = logoCandidates[sourceIndex] || ''

  useEffect(() => {
    setImageError(false)
    setSourceIndex(0)
  }, [brandDomain, clientId])

  const sizeClass =
    size === 'lg' ? 'brand-logo-lg' : size === 'sm' ? 'brand-logo-sm' : 'brand-logo-md'

  if (!logoUrl || imageError) {
    if (!useMonogramFallback) {
      return null
    }

    return (
      <div className={`brand-logo-fallback ${sizeClass} ${className}`.trim()} aria-hidden="true">
        {brand?.shortCode || brand?.name?.slice(0, 2)?.toUpperCase() || 'BR'}
      </div>
    )
  }

  return (
    <div className={`brand-logo-shell ${sizeClass} ${className}`.trim()}>
      <img
        src={logoUrl}
        alt={`${brand.name} logo`}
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

export default BrandLogo
