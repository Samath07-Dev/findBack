import axios from 'axios'

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace(/\/+$/, '')

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
})

function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response?.data?.error) {
    return error.response.data.error
  }
  if (error.code === 'ECONNABORTED') {
    return 'The request timed out. Please check your connection and try again.'
  }
  if (!error.response) {
    return 'Unable to connect to the FindBack server. Make sure the backend is running.'
  }
  return fallback
}

export async function healthCheck() {
  const { data } = await api.get('/health')
  return data
}

export async function fetchItems(params = {}) {
  try {
    const cleanParams = {}
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        cleanParams[key] = value
      }
    })
    const { data } = await api.get('/items', { params: cleanParams })
    return data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load items.'))
  }
}

export async function fetchItemById(id) {
  try {
    const { data } = await api.get(`/items/${id}`)
    return data.item
  } catch (error) {
    const err = new Error(extractErrorMessage(error, 'Failed to load item details.'))
    err.status = error.response?.status
    throw err
  }
}

export async function fetchRelatedItems(id, limit = 3) {
  try {
    const { data } = await api.get(`/items/${id}/related`, { params: { limit } })
    return data.items || []
  } catch {
    return []
  }
}

export async function createItem(formData, onUploadProgress) {
  try {
    // Let Axios set the multipart/form-data Content-Type boundary automatically
    const { data } = await api.post('/items', formData, {
      onUploadProgress,
    })
    return data
  } catch (error) {
    const err = new Error(extractErrorMessage(error, 'Failed to submit item report.'))
    err.fieldErrors = error.response?.data?.errors || {}
    throw err
  }
}

export async function updateItemStatus(id, status) {
  try {
    const { data } = await api.patch(`/items/${id}/status`, { status })
    return data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to update item status.'))
  }
}

export async function fetchStats() {
  try {
    const { data } = await api.get('/stats')
    return data
  } catch (error) {
    throw new Error(extractErrorMessage(error, 'Failed to load platform statistics.'))
  }
}

export default api
