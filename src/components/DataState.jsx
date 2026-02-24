function DataState({ title, message, actionLabel, onAction }) {
  return (
    <div className="container route-page">
      <section className="empty-state reveal" style={{ '--delay': '0.04s' }}>
        <h1>{title}</h1>
        <p>{message}</p>
        {actionLabel && onAction ? (
          <button type="button" className="empty-state-button" onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
      </section>
    </div>
  )
}

export default DataState
