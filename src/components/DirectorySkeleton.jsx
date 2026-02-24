function SkeletonCard({ tall = false }) {
  return (
    <article className={tall ? 'skeleton-card skeleton-card-tall' : 'skeleton-card'}>
      <div className="skeleton-line skeleton-w-35" />
      <div className="skeleton-line skeleton-w-70" />
      <div className="skeleton-line skeleton-w-55" />
      <div className="skeleton-line skeleton-w-85" />
      {tall ? <div className="skeleton-line skeleton-w-40" /> : null}
    </article>
  )
}

function DirectorySkeleton() {
  return (
    <div className="container route-page skeleton-page">
      <section className="skeleton-hero">
        <div className="skeleton-line skeleton-w-25" />
        <div className="skeleton-line skeleton-w-70 skeleton-line-lg" />
        <div className="skeleton-line skeleton-w-90" />
        <div className="skeleton-line skeleton-w-60" />
      </section>

      <section className="route-section">
        <div className="skeleton-grid skeleton-grid-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonCard key={`network-skeleton-${index}`} />
          ))}
        </div>
      </section>

      <section className="route-section">
        <div className="skeleton-grid skeleton-grid-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={`program-skeleton-${index}`} tall />
          ))}
        </div>
      </section>
    </div>
  )
}

export default DirectorySkeleton
