import { useState } from 'react'
import { daysFromToday, formatDate, labelFor, SOURCES, STATUSES, WORK_MODES } from '../constants'

/** Location, work mode and source, without repeating "Remote" twice. */
function metaLine(application) {
  const mode = labelFor(WORK_MODES, application.workMode)
  const parts = []
  if (application.location && application.location.toLowerCase() !== mode.toLowerCase()) {
    parts.push(application.location)
  }
  parts.push(mode, `via ${labelFor(SOURCES, application.source)}`)
  return parts.join(' | ')
}

export default function ApplicationCard({ application, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const due = daysFromToday(application.nextStepOn)

  let dueLabel = ''
  if (application.nextStep && due !== null) {
    if (due < 0) dueLabel = `overdue by ${Math.abs(due)} day${Math.abs(due) === 1 ? '' : 's'}`
    else if (due === 0) dueLabel = 'due today'
    else dueLabel = `in ${due} day${due === 1 ? '' : 's'}`
  }

  return (
    <article className="card">
      <div className="card-main">
        <div className="card-head">
          <h2>{application.company}</h2>
          <span className={`badge badge-${application.status}`}>
            {labelFor(STATUSES, application.status)}
          </span>
        </div>

        <p className="role">{application.role}</p>

        <p className="meta">{metaLine(application)}</p>

        {application.nextStep && (
          <p className="next-step">
            <span className="next-step-label">Next step</span>
            {application.nextStep}
            {dueLabel && <span className={due < 0 ? 'due due-late' : 'due'}> ({dueLabel})</span>}
          </p>
        )}

        {application.notes && <p className="notes">{application.notes}</p>}
      </div>

      <div className="card-side">
        
        {application.status !== 'wishlist' && <p className="date">Applied {formatDate(application.appliedOn)}</p>}
        {application.salary && <p className="salary">{application.salary}</p>}

        <div className="card-actions">
          {application.jobUrl && (
            <a className="btn btn-ghost" href={application.jobUrl} target="_blank" rel="noreferrer">
              Job link
            </a>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => onEdit(application)}>
            Edit
          </button>
          {confirming ? (
            <>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setConfirming(false)
                  onDelete(application)
                }}
              >
                Confirm delete
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={() => setConfirming(true)}>
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
