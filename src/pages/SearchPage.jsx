import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Compass, Search, Sparkles } from 'lucide-react'
import NetworkCard from '../components/NetworkCard.jsx'
import ProgramCard from '../components/ProgramCard.jsx'
import Seo from '../components/Seo.jsx'
import { useDirectory } from '../context/DirectoryContext.jsx'
import { buildAbsoluteUrl } from '../lib/seo.js'

const quickSearches = ['notion', 'impact', 'canva', 'vpn']

function SearchPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const query = (searchParams.get('q') || '').trim()
  const normalizedQuery = query.toLowerCase()
  const [searchQuery, setSearchQuery] = useState(query)

  const { programs, networks, getBrand, getNetwork, getProgramsByNetwork } = useDirectory()

  useEffect(() => {
    setSearchQuery(query)
  }, [query])

  const matchingPrograms = useMemo(() => {
    if (!normalizedQuery) {
      return []
    }

    return programs.filter((program) => {
      const brand = getBrand(program.brandSlug)
      const network = program.networkSlug ? getNetwork(program.networkSlug) : null

      return [program.name, brand?.name, network?.name]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedQuery))
    })
  }, [normalizedQuery, programs, getBrand, getNetwork])

  const matchingNetworks = useMemo(() => {
    if (!normalizedQuery) {
      return []
    }

    return networks.filter((network) => network.name.toLowerCase().includes(normalizedQuery))
  }, [normalizedQuery, networks])

  const totalMatches = matchingPrograms.length + matchingNetworks.length
  const description = query
    ? `Search results for ${query} across affiliate programs and networks on AffMandu.`
    : 'Search affiliate programs and networks by brand name, network, or offer title.'
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SearchResultsPage',
    name: query ? `Search results for ${query}` : 'Affiliate Program Search',
    description,
    url: buildAbsoluteUrl(query ? `/search?q=${encodeURIComponent(query)}` : '/search'),
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()

    const trimmedQuery = searchQuery.trim()

    if (!trimmedQuery) {
      navigate('/search')
      return
    }

    navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`)
  }

  return (
    <div className="container route-page">
      <Seo
        title={query ? `Search results for "${query}"` : 'Search'}
        description={description}
        path="/search"
        canonicalPath="/search"
        noindex
        jsonLd={schema}
      />
      <header className="search-hero reveal" style={{ '--delay': '0.04s' }}>
        <div className="search-hero-top">
          <div>
            <p className="search-overline">
              <Sparkles size={14} /> Intent-first search
            </p>
            <h1>Find Programs & Networks Fast</h1>
            <p className="search-hero-sub">
              Search once and get matching affiliate programs plus network matches in one place.
            </p>
          </div>
          {query ? (
            <div className="search-counter-group">
              <p>
                <strong>{totalMatches}</strong>
                <span>Total</span>
              </p>
              <p>
                <strong>{matchingPrograms.length}</strong>
                <span>Programs</span>
              </p>
              <p>
                <strong>{matchingNetworks.length}</strong>
                <span>Networks</span>
              </p>
            </div>
          ) : (
            <div className="search-counter-group">
              <p>
                <strong>{programs.length}</strong>
                <span>Programs indexed</span>
              </p>
              <p>
                <strong>{networks.length}</strong>
                <span>Networks indexed</span>
              </p>
            </div>
          )}
        </div>

        <form className="search-bar-modern" onSubmit={handleSearchSubmit}>
          <Search size={20} />
          <input
            type="text"
            placeholder="Try: impact, hubspot, canva, nordvpn"
            aria-label="Search programs and networks"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        {query ? (
          <div className="search-summary-bar">
            <p>
              Showing {totalMatches} result{totalMatches === 1 ? '' : 's'} for <strong>"{query}"</strong>
            </p>
            <Link to="/search" className="search-clear-link">
              Clear search
            </Link>
          </div>
        ) : (
          <div className="search-suggestion-row">
            <span>
              <Compass size={14} /> Quick searches:
            </span>
            {quickSearches.map((term) => (
              <Link key={term} to={`/search?q=${encodeURIComponent(term)}`} className="search-chip">
                {term}
              </Link>
            ))}
          </div>
        )}
      </header>

      {query && !totalMatches ? (
        <section className="empty-state reveal" style={{ '--delay': '0.06s' }}>
          <h1>No matches</h1>
          <p>No program or network names matched your search.</p>
          <Link to="/programs">Browse programs</Link>
        </section>
      ) : null}

      {!!matchingPrograms.length && (
        <section className="route-section search-section-shell">
          <div className="search-section-head">
            <h2>Matching Programs</h2>
            <span>{matchingPrograms.length}</span>
          </div>
          <div className="program-grid">
            {matchingPrograms.map((program, index) => {
              const brand = getBrand(program.brandSlug)
              const network = program.networkSlug ? getNetwork(program.networkSlug) : null

              if (!brand) {
                return null
              }

              return (
                <ProgramCard
                  key={program.slug}
                  program={program}
                  brand={brand}
                  network={network}
                  style={{ '--delay': `${0.03 * index}s` }}
                />
              )
            })}
          </div>
        </section>
      )}

      {!!matchingNetworks.length && (
        <section className="route-section search-section-shell">
          <div className="search-section-head">
            <h2>Matching Networks</h2>
            <span>{matchingNetworks.length}</span>
          </div>
          <div className="network-grid">
            {matchingNetworks.map((network, index) => (
              <NetworkCard
                key={network.slug}
                network={network}
                programCount={getProgramsByNetwork(network.slug).length}
                style={{ '--delay': `${0.03 * index}s` }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default SearchPage
