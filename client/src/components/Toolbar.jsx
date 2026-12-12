import { SORTS, STATUSES } from '../constants'

export default function Toolbar({ filters, onChange, count, loading }) {
  const setStatus = (status) => onChange({ ...filters, status })

  return (
    <section className="toolbar" aria-label="Filters">
      <div className="chips" role="group" aria-label="Filter by status">
        <button
          type="button"
          className={filters.status === 'all' ? 'chip chip-active' : 'chip'}
          onClick={() => setStatus('all')}
        >
          All
        </button>
        {STATUSES.map((status) => (
          <button
            type="button"
            key={status.value}
            className={filters.status === status.value ? 'chip chip-active' : 'chip'}
            onClick={() => setStatus(status.value)}
          >
            {status.label}
          </button>
        ))}
      </div>

      <div className="toolbar-right">
        <input
          type="search"
          className="input search"
          placeholder="Search company or role"
          value={filters.q}
          onChange={(event) => onChange({ ...filters, q: event.target.value })}
          aria-label="Search applications"
        />
        <select
          className="input select"
          value={filters.sort}
          onChange={(event) => onChange({ ...filters, sort: event.target.value })}
          aria-label="Sort applications"
        >
          {SORTS.map((sort) => (
            <option key={sort.value} value={sort.value}>
              {sort.label}
            </option>
          ))}
        </select>
        <span className="count">{loading ? 'Loading...' : `${count} shown`}</span>
      </div>
    </section>
  )
}
