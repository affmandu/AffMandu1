import { Link } from 'react-router-dom'
import { ArrowUpRight, Layers } from 'lucide-react'

function CategoryTile({ category, programCount = 0, style }) {
  return (
    <Link to={`/category/${category.slug}`} className="category-tile reveal" style={style}>
      <div>
        <p className="category-label" style={{ color: category.accent }}>
          <Layers size={14} /> {programCount} programs
        </p>
        <h3>{category.name}</h3>
        <p>{category.description}</p>
      </div>
      <ArrowUpRight size={18} />
    </Link>
  )
}

export default CategoryTile
