const DEFAULT_API_BASE_URL = 'https://sece-ecom-prod-wtf6.onrender.com'

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export function buildApiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}

export async function apiRequest(path, { method = 'GET', body, token, signal } = {}) {
  const authToken = token ?? localStorage.getItem('token')
  const headers = {}

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  const response = await fetch(buildApiUrl(path), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  })

  let data
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    data = await response.json()
  } else {
    const text = await response.text()
    data = text ? { msg: text } : null
  }

  if (!response.ok) {
    throw new ApiError(
      data?.msg || `Request failed with status ${response.status}`,
      response.status,
      Array.isArray(data?.errors) ? data.errors : []
    )
  }

  return data
}

export const checkHealth = (signal) => apiRequest('/health', { signal })

export const registerUser = (payload) =>
  apiRequest('/api/register', { method: 'POST', body: payload })

export const loginUser = (payload) =>
  apiRequest('/api/login', { method: 'POST', body: payload })

export const fetchProducts = (maxlimit = 100, signal) =>
  apiRequest(`/products?maxlimit=${encodeURIComponent(maxlimit)}`, { signal })

export const fetchProductById = (pid, signal) =>
  apiRequest(`/product?pid=${encodeURIComponent(pid)}`, { signal })

export const createProduct = (payload) =>
  apiRequest('/products', { method: 'POST', body: payload })

export const bulkCreateProducts = (items) =>
  apiRequest('/bulkproducts', { method: 'POST', body: items })

export const updateProduct = (id, payload) =>
  apiRequest(`/product/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload })

export const deleteProduct = (id) =>
  apiRequest(`/product/${encodeURIComponent(id)}`, { method: 'DELETE' })
