import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

function Breadcrumbs({ items = [] }) {
  if (!items.length) {
    return null
  }

  return (
    <nav className="breadcrumbs reveal" aria-label="Breadcrumb" style={{ '--delay': '0.02s' }}>
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <li key={`${item.name}-${index}`}>
              {item.to && !isLast ? <Link to={item.to}>{item.name}</Link> : <span>{item.name}</span>}
              {!isLast ? <ChevronRight size={13} aria-hidden="true" /> : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default Breadcrumbs
