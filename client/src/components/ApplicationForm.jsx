import { useEffect, useState } from 'react'
import { createApplication, describeError, updateApplication } from '../api'
import { SOURCES, STATUSES, WORK_MODES } from '../constants'

const emptyForm = {
  company: '',
  role: '',
  status: 'applied',
  workMode: 'remote',
  source: 'linkedin',
  location: '',
  salary: '',
  appliedOn: new Date().toISOString().slice(0, 10),
  jobUrl: '',
  contactName: '',
  contactEmail: '',
  nextStep: '',
  nextStepOn: '',
  notes: '',
}

const dateInput = (value) => (value ? String(value).slice(0, 10) : '')

/** Build the form state from an existing record (edit) or blanks (create). */
function toFormState(application) {
  if (!application) return { ...emptyForm }
  return {
    ...emptyForm,
    ...application,
    appliedOn: dateInput(application.appliedOn),
    nextStepOn: dateInput(application.nextStepOn),
    contactName: application.contactName ?? '',
    contactEmail: application.contactEmail ?? '',
    nextStep: application.nextStep ?? '',
    notes: application.notes ?? '',
  }
}

export default function ApplicationForm({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(() => toFormState(initial))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const isEdit = Boolean(initial)

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  function set(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    // Empty optional fields are sent as empty strings or omitted, never as
    // the literal "null", so the API keeps its own defaults.
    const payload = {
      ...form,
      nextStepOn: form.nextStepOn || null,
    }

    try {
      const saved = isEdit
        ? await updateApplication(initial.id, payload)
        : await createApplication(payload)
      onSaved(saved, !isEdit)
    } catch (err) {
      setError(describeError(err))
      setSaving(false)
    }
  }

  return (
    <div className="overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <header className="modal-head">
          <h2 id="form-title">{isEdit ? `Edit ${initial.company}` : 'New application'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            x
          </button>
        </header>

        <form onSubmit={handleSubmit} className="form">
          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="grid-2">
            <label className="field">
              <span>Company *</span>
              <input
                className="input"
                value={form.company}
                onChange={(event) => set('company', event.target.value)}
                required
                maxLength={80}
                autoFocus
              />
            </label>
            <label className="field">
              <span>Role *</span>
              <input
                className="input"
                value={form.role}
                onChange={(event) => set('role', event.target.value)}
                required
                maxLength={120}
              />
            </label>
            <label className="field">
              <span>Status</span>
              <select className="input" value={form.status} onChange={(event) => set('status', event.target.value)}>
                {STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Applied on</span>
              <input
                type="date"
                className="input"
                value={form.appliedOn}
                onChange={(event) => set('appliedOn', event.target.value)}
              />
            </label>
            <label className="field">
              <span>Work mode</span>
              <select className="input" value={form.workMode} onChange={(event) => set('workMode', event.target.value)}>
                {WORK_MODES.map((mode) => (
                  <option key={mode.value} value={mode.value}>{mode.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Found on</span>
              <select className="input" value={form.source} onChange={(event) => set('source', event.target.value)}>
                {SOURCES.map((source) => (
                  <option key={source.value} value={source.value}>{source.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Location</span>
              <input
                className="input"
                value={form.location}
                onChange={(event) => set('location', event.target.value)}
                maxLength={80}
                placeholder="Bengaluru, or Remote"
              />
            </label>
            <label className="field">
              <span>Salary or stipend</span>
              <input
                className="input"
                value={form.salary}
                onChange={(event) => set('salary', event.target.value)}
                maxLength={40}
                placeholder="12-15 LPA"
              />
            </label>
            <label className="field field-wide">
              <span>Job link</span>
              <input
                className="input"
                value={form.jobUrl}
                onChange={(event) => set('jobUrl', event.target.value)}
                placeholder="https://"
              />
            </label>
            <label className="field">
              <span>Contact name</span>
              <input
                className="input"
                value={form.contactName}
                onChange={(event) => set('contactName', event.target.value)}
                maxLength={80}
              />
            </label>
            <label className="field">
              <span>Contact email</span>
              <input
                className="input"
                value={form.contactEmail}
                onChange={(event) => set('contactEmail', event.target.value)}
                placeholder="recruiter@example.com"
              />
            </label>
            <label className="field">
              <span>Next step</span>
              <input
                className="input"
                value={form.nextStep}
                onChange={(event) => set('nextStep', event.target.value)}
                maxLength={140}
                placeholder="Follow up with the recruiter"
              />
            </label>
            <label className="field">
              <span>Next step due</span>
              <input
                type="date"
                className="input"
                value={form.nextStepOn}
                onChange={(event) => set('nextStepOn', event.target.value)}
              />
            </label>
            <label className="field field-wide">
              <span>Notes</span>
              <textarea
                className="input textarea"
                value={form.notes}
                onChange={(event) => set('notes', event.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="What was asked, what you sent, what to remember"
              />
            </label>
          </div>

          <footer className="modal-foot">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Add application'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}
