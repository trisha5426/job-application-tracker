export const STATUSES = [
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
]

export const WORK_MODES = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
]

export const SOURCES = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'wellfound', label: 'Wellfound' },
  { value: 'referral', label: 'Referral' },
  { value: 'company-site', label: 'Company site' },
  { value: 'other', label: 'Other' },
]

export const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'company', label: 'Company A-Z' },
  { value: 'updated', label: 'Recently updated' },
]

export const labelFor = (options, value) =>
  options.find((option) => option.value === value)?.label ?? value

/** "2026-12-01" -> "1 Dec 2026". Kept simple and timezone-safe. */
export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function daysFromToday(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const startOfDate = new Date(date)
  startOfDate.setHours(0, 0, 0, 0)
  return Math.round((startOfDate - startOfToday) / 86400000)
}
