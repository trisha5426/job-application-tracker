import { useCallback, useEffect, useState } from 'react'
import { deleteApplication, describeError, getStats, listApplications } from './api'
import ApplicationForm from './components/ApplicationForm'
import ApplicationList from './components/ApplicationList'
import StatsBar from './components/StatsBar'
import Toolbar from './components/Toolbar'

export default function App() {
  const [filters, setFilters] = useState({ status: 'all', q: '', sort: 'newest' })
  const [applications, setApplications] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  // One function loads both the list and the counters, so the two never
  // disagree after an edit.
  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [list, nextStats] = await Promise.all([listApplications(filters), getStats()])
      setApplications(list.applications)
      setStats(nextStats)
      setError('')
    } catch (err) {
      setError(describeError(err))
      setApplications([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  // Fetching on mount and on every filter change is what an effect is for here:
  // the data lives on the server, so it cannot be derived during render.
  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    refresh()
  }, [refresh])

  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(''), 3200)
    return () => clearTimeout(timer)
  }, [notice])

  function openNew() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(application) {
    setEditing(application)
    setFormOpen(true)
  }

  function handleSaved(application, wasNew) {
    setFormOpen(false)
    setEditing(null)
    setNotice(wasNew ? `Saved ${application.company}.` : `Updated ${application.company}.`)
    refresh()
  }

  async function handleDelete(application) {
    try {
      await deleteApplication(application.id)
      setNotice(`Deleted ${application.company}.`)
      refresh()
    } catch (err) {
      setError(describeError(err))
    }
  }

  return (
    <div className="page">
      <header className="masthead">
        <div>
          <h1>Job Application Tracker</h1>
          <p className="lede">
            Every application, its status and the next thing you owe it. Data lives in MongoDB, not the browser.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          + New application
        </button>
      </header>

      <StatsBar stats={stats} />

      <Toolbar
        filters={filters}
        onChange={setFilters}
        onNew={openNew}
        count={applications.length}
        loading={loading}
      />

      {notice && <div className="toast">{notice}</div>}

      <ApplicationList
        applications={applications}
        loading={loading}
        error={error}
        onEdit={openEdit}
        onDelete={handleDelete}
        onRetry={refresh}
        hasFilters={filters.status !== 'all' || filters.q.trim() !== ''}
      />

      {formOpen && (
        <ApplicationForm
          initial={editing}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
          onSaved={handleSaved}
        />
      )}

      <footer className="footer">
        Demo data is fictional. Built with React, Express and MongoDB.
      </footer>
    </div>
  )
}
