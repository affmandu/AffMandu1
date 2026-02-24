import { Link } from 'react-router-dom'
import { CircleDollarSign, Headphones, Hourglass } from 'lucide-react'
import NetworkLogo from './NetworkLogo.jsx'

const getHostname = (website) => {
  if (!website) {
    return ''
  }

  try {
    const normalized = website.startsWith('http://') || website.startsWith('https://') ? website : `https://${website}`
    return new URL(normalized).hostname.replace(/^www\./, '')
  } catch {
    return website
  }
}

function NetworkCard({ network, programCount = 0, style }) {
  const hostname = getHostname(network.website)

  return (
    <article className="network-card reveal" style={style}>
      <div className="network-card-top">
        <NetworkLogo network={network} size="lg" />
        <span className="network-count-badge">{programCount} Programs</span>
      </div>

      <div className="network-card-title-wrap">
        <h3>{network.name}</h3>
        {hostname ? <p className="network-card-site">{hostname}</p> : null}
      </div>

      {network.description ? <p className="network-description">{network.description}</p> : null}

      <div className="network-stat-grid">
        <p className="network-stat-item">
          <CircleDollarSign size={14} />
          <span>Payout</span>
          <strong>{network.payoutWindow}</strong>
        </p>
        <p className="network-stat-item">
          <Hourglass size={14} />
          <span>Approval</span>
          <strong>{network.avgApproval}</strong>
        </p>
      </div>

      {network.supportLevel ? (
        <p className="network-support">
          <Headphones size={14} /> {network.supportLevel}
        </p>
      ) : null}

      <div className="network-card-divider" aria-hidden="true" />

      <div className="network-card-actions">
        <Link to={`/network/${network.slug}`} className="network-view-btn">
          View Network
        </Link>
      </div>
    </article>
  )
}

export default NetworkCard
