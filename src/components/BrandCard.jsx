import { Link } from 'react-router-dom'
import { ArrowRight, BadgeDollarSign, Clock4, Globe, MapPin } from 'lucide-react'
import BrandLogo from './BrandLogo.jsx'

function BrandCard({ brand, network, programCount, primaryProgram, targetPath, style }) {
  return (
    <article className="brand-card reveal" style={style}>
      <BrandLogo brand={brand} size="md" />
      <div className="brand-card-copy">
        <h3>{brand.name}</h3>
        <p>
          <MapPin size={14} /> {brand.location}
        </p>
        <p>
          <Globe size={14} /> {network ? network.name : 'In-house program'}
        </p>
      </div>

      {primaryProgram ? (
        <div className="brand-inline-program">
          <p className="brand-inline-program-name">{primaryProgram.name}</p>
          <p>
            <BadgeDollarSign size={13} /> {primaryProgram.commission}
          </p>
          <p>
            <Clock4 size={13} /> {primaryProgram.cookieDays}-day cookie
          </p>
        </div>
      ) : null}

      <div className="brand-card-footer">
        <span>{programCount} program(s)</span>
        <Link to={targetPath}>
          {primaryProgram ? 'Open Program' : 'Open Brand'} <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  )
}

export default BrandCard
