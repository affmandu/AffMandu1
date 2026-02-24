import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Globe, Timer } from 'lucide-react'
import BrandLogo from './BrandLogo.jsx'

function ProgramCard({ program, brand, network, compact = false, style }) {
  return (
    <article className={compact ? 'program-card program-card-compact reveal' : 'program-card reveal'} style={style}>
      <div className="program-card-header">
        <span className={program.type === 'inhouse' ? 'tag tag-inhouse' : 'tag tag-network'}>
          {program.type === 'inhouse' ? 'In-House' : 'Network'}
        </span>
        <p className="epc-pill">EPC {program.epc}</p>
      </div>

      <h3>{program.name}</h3>
      <div className="program-brand-row">
        <BrandLogo brand={brand} size="sm" />
        <Link to={`/brand/${brand.slug}`}>{brand.name}</Link>
      </div>

      <div className="program-meta-grid">
        <p>
          <strong>Commission</strong>
          <span>{program.commission}</span>
        </p>
        <p>
          <strong>Payout Type</strong>
          <span>{program.payoutModel}</span>
        </p>
        <p>
          <strong>Cookie</strong>
          <span>{program.cookieDays} days</span>
        </p>
        <p>
          <strong>Approval</strong>
          <span>
            <Timer size={13} /> {program.approvalTime}
          </span>
        </p>
      </div>

      <div className="program-card-footer">
        {network ? (
          <Link to={`/network/${network.slug}`}>
            <Globe size={14} /> Via {network.name}
          </Link>
        ) : (
          <Link to={`/brand/${brand.slug}`}>
            <Building2 size={14} /> Direct with {brand.name}
          </Link>
        )}
        <Link to={`/program/${program.slug}`}>
          View Program <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  )
}

export default ProgramCard
