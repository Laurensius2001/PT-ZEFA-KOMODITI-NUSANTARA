export class ApiError extends Error {
  constructor(message, status = 500, isUnavailable = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.isUnavailable = isUnavailable
  }
}

async function apiRequest(url, options = {}) {
  let response
  try {
    response = await fetch(url, {
      credentials: 'same-origin',
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    })
  } catch {
    throw new ApiError('Network error while contacting API.', 0, true)
  }

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    // Happens when running plain `vite dev` without Cloudflare Pages Functions (`wrangler pages dev`)
    throw new ApiError('Backend API endpoint is unavailable in this environment.', response.status, true)
  }

  const data = await response.json()
  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (${response.status})`, response.status, false)
  }
  return data
}

export function fetchPublicSiteData() {
  return apiRequest('/api/public', { method: 'GET' })
}

export function submitPublicInquiry(payload) {
  return apiRequest('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function loginAdmin({ email, password, rememberMe }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, rememberMe }),
  })
}

export function fetchAdminSession() {
  return apiRequest('/api/auth/me', { method: 'GET' })
}

export function logoutAdmin() {
  return apiRequest('/api/auth/logout', { method: 'POST' })
}

export function fetchAdminBootstrap() {
  return apiRequest('/api/admin/bootstrap', { method: 'GET' })
}

export function createAdminProduct(payload) {
  return apiRequest('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateAdminProduct(id, payload) {
  return apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteAdminProduct(id) {
  return apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function reorderAdminProducts(orderedIds) {
  return apiRequest('/api/admin/products/reorder', {
    method: 'PUT',
    body: JSON.stringify({ orderedIds }),
  })
}

export function updateAdminSettings(payload) {
  return apiRequest('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function updateAdminInquiryStatus(id, status) {
  return apiRequest(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}
