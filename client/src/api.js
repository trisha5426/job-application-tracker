import axios from 'axios'

// Every network call in the app goes through this one file.
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

/** Turn an axios failure into a sentence a person can read. */
export function describeError(error) {
  if (error.response?.data?.errors) {
    const first = Object.values(error.response.data.errors)[0]
    return first || error.response.data.error
  }
  if (error.response?.data?.error) return error.response.data.error
  if (error.code === 'ERR_NETWORK') {
    return 'Cannot reach the API. Is the server running on port 5000?'
  }
  return error.message || 'Something went wrong.'
}

export const listApplications = (params) =>
  api.get('/applications', { params }).then((res) => res.data)

export const getStats = () => api.get('/applications/stats').then((res) => res.data)

export const createApplication = (payload) =>
  api.post('/applications', payload).then((res) => res.data.application)

export const updateApplication = (id, payload) =>
  api.patch(`/applications/${id}`, payload).then((res) => res.data.application)

export const deleteApplication = (id) => api.delete(`/applications/${id}`)

export default api
