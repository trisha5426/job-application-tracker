import ApplicationCard from './ApplicationCard'

export default function ApplicationList({
  applications,
  loading,
  error,
  onEdit,
  onDelete,
  onRetry,
  hasFilters,
}) {
  if (error) {
    return (
      <div className="state state-error" role="alert">
        <h2>Could not load applications</h2>
        <p>{error}</p>
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      </div>
    )
  }

  if (loading && applications.length === 0) {
    return <div className="state">Loading applications...</div>
  }

  if (applications.length === 0) {
    return (
      <div className="state">
        <h2>{hasFilters ? 'No applications match this filter' : 'No applications yet'}</h2>
        <p>
          {hasFilters
            ? 'Clear the search or pick a different status.'
            : 'Add your first application with the button above.'}
        </p>
      </div>
    )
  }

  return (
    <section className="list" aria-label="Applications">
      {applications.map((application) => (
        <ApplicationCard
          key={application.id}
          application={application}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </section>
  )
}
