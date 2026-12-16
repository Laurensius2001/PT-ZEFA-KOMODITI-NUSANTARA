import {
  INITIAL_ADMIN_PRODUCTS,
  INITIAL_INQUIRIES,
  INITIAL_SITE_SETTINGS,
} from '../data/adminSeedData'

const DEV_PRODUCTS_KEY = 'zefa-dev-products'
const DEV_SETTINGS_KEY = 'zefa-dev-settings'
const DEV_INQUIRIES_KEY = 'zefa-dev-inquiries'
const DEV_EMAIL_OTP_KEY = 'zefa-dev-email-otp'
export const CONTENT_SYNC_CHANNEL = 'zefa-content-sync'

export function notifyContentUpdated() {
  try {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new window.BroadcastChannel(CONTENT_SYNC_CHANNEL)
      channel.postMessage({ type: 'content-updated', at: Date.now() })
      channel.close()
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted browsers
  }
}

export class ApiError extends Error {
  constructor(message, status = 500, isUnavailable = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.isUnavailable = isUnavailable
  }
}

function readDevStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage errors
  }
  return fallback
}

function writeDevStore(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage errors
  }
}

async function apiRequest(url, options = {}) {
  let response
  try {
    response = await fetch(url, {
      cache: 'no-store',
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

export async function fetchPublicSiteData() {
  try {
    return await apiRequest('/api/public', { method: 'GET' })
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      const products = readDevStore(DEV_PRODUCTS_KEY, INITIAL_ADMIN_PRODUCTS).filter(
        (item) => item.active !== false,
      )
      const settings = readDevStore(DEV_SETTINGS_KEY, INITIAL_SITE_SETTINGS)
      return { products, settings }
    }
    throw err
  }
}

export async function submitPublicInquiry(payload) {
  try {
    return await apiRequest('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      const list = readDevStore(DEV_INQUIRIES_KEY, INITIAL_INQUIRIES)
      const created = {
        id: `inq-${Date.now().toString(36)}`,
        name: payload.name,
        company: payload.company,
        email: payload.email,
        whatsapp: payload.whatsapp || '',
        commodity: payload.commodity,
        volume: payload.volume || '',
        message: payload.message,
        status: 'new',
        date: 'Baru saja',
      }
      writeDevStore(DEV_INQUIRIES_KEY, [created, ...list])
      return { inquiry: created }
    }
    throw err
  }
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

export async function fetchAdminBootstrap() {
  try {
    return await apiRequest('/api/admin/bootstrap', { method: 'GET' })
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      return {
        products: readDevStore(DEV_PRODUCTS_KEY, INITIAL_ADMIN_PRODUCTS),
        settings: readDevStore(DEV_SETTINGS_KEY, INITIAL_SITE_SETTINGS),
        inquiries: readDevStore(DEV_INQUIRIES_KEY, INITIAL_INQUIRIES),
      }
    }
    throw err
  }
}

export async function createAdminProduct(payload) {
  try {
    const result = await apiRequest('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    notifyContentUpdated()
    return result
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      const list = readDevStore(DEV_PRODUCTS_KEY, INITIAL_ADMIN_PRODUCTS)
      const created = { ...payload, id: payload.id || `prod-${Date.now().toString(36)}` }
      writeDevStore(DEV_PRODUCTS_KEY, [...list, created])
      notifyContentUpdated()
      return { product: created }
    }
    throw err
  }
}

export async function updateAdminProduct(id, payload) {
  try {
    const result = await apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
    notifyContentUpdated()
    return result
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      const list = readDevStore(DEV_PRODUCTS_KEY, INITIAL_ADMIN_PRODUCTS)
      const updated = { ...payload, id }
      writeDevStore(
        DEV_PRODUCTS_KEY,
        list.map((item) => (item.id === id ? updated : item)),
      )
      notifyContentUpdated()
      return { product: updated }
    }
    throw err
  }
}

export async function deleteAdminProduct(id) {
  try {
    const result = await apiRequest(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    notifyContentUpdated()
    return result
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      const list = readDevStore(DEV_PRODUCTS_KEY, INITIAL_ADMIN_PRODUCTS)
      writeDevStore(
        DEV_PRODUCTS_KEY,
        list.filter((item) => item.id !== id),
      )
      notifyContentUpdated()
      return { ok: true }
    }
    throw err
  }
}

export async function reorderAdminProducts(orderedIds) {
  try {
    const result = await apiRequest('/api/admin/products/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    })
    notifyContentUpdated()
    return result
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      const list = readDevStore(DEV_PRODUCTS_KEY, INITIAL_ADMIN_PRODUCTS)
      const byId = new Map(list.map((item) => [item.id, item]))
      const reordered = orderedIds.map((id) => byId.get(id)).filter(Boolean)
      writeDevStore(DEV_PRODUCTS_KEY, reordered)
      notifyContentUpdated()
      return { ok: true }
    }
    throw err
  }
}

export async function updateAdminSettings(payload) {
  try {
    const result = await apiRequest('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
    notifyContentUpdated()
    return result
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      writeDevStore(DEV_SETTINGS_KEY, payload)
      notifyContentUpdated()
      return { settings: payload }
    }
    throw err
  }
}

export async function updateAdminInquiryStatus(id, status) {
  try {
    return await apiRequest(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      const list = readDevStore(DEV_INQUIRIES_KEY, INITIAL_INQUIRIES)
      const updatedList = list.map((item) => (item.id === id ? { ...item, status } : item))
      writeDevStore(DEV_INQUIRIES_KEY, updatedList)
      return { inquiry: updatedList.find((item) => item.id === id) }
    }
    throw err
  }
}

export async function requestAdminEmailChange({ newEmail, currentPassword }) {
  try {
    return await apiRequest('/api/admin/profile/email-request', {
      method: 'POST',
      body: JSON.stringify({ newEmail, currentPassword }),
    })
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      const devCode = String(Math.floor(100000 + Math.random() * 900000))
      writeDevStore(DEV_EMAIL_OTP_KEY, { newEmail, code: devCode })
      return { ok: true, pendingEmail: newEmail, expiresInMinutes: 10, devSimulatedCode: devCode }
    }
    throw err
  }
}

export async function verifyAdminEmailChange({ code }) {
  try {
    return await apiRequest('/api/admin/profile/email-verify', {
      method: 'POST',
      body: JSON.stringify({ code }),
    })
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      const stored = readDevStore(DEV_EMAIL_OTP_KEY, null)
      if (!stored || stored.code !== String(code).trim()) {
        throw new ApiError('Kode verifikasi simulasi tidak cocok.', 400, false)
      }
      window.localStorage.removeItem(DEV_EMAIL_OTP_KEY)
      return {
        user: {
          email: stored.newEmail,
          displayName: 'Administrator PT ZEFA',
          role: 'Super Admin',
        },
      }
    }
    throw err
  }
}

export async function updateAdminPassword({ currentPassword, newPassword, confirmPassword }) {
  try {
    return await apiRequest('/api/admin/profile/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    })
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      return { ok: true }
    }
    throw err
  }
}

async function translateFieldsInDevFallback(fields) {
  const entries = Object.entries(fields).filter(([, value]) => String(value || '').trim())
  const results = await Promise.all(
    entries.map(async ([key, text]) => {
      try {
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=id|en`,
        )
        if (!res.ok) return [key, text]
        const data = await res.json()
        const translated = String(data?.responseData?.translatedText || '').trim()
        return [key, translated || text]
      } catch {
        return [key, text]
      }
    }),
  )
  return { translations: Object.fromEntries(results), provider: 'dev-fallback' }
}

export async function translateAdminProductFields({ name, fields }) {
  try {
    return await apiRequest('/api/admin/translate', {
      method: 'POST',
      body: JSON.stringify({ name, fields }),
    })
  } catch (err) {
    if (import.meta.env.DEV && err?.isUnavailable) {
      return translateFieldsInDevFallback(fields)
    }
    throw err
  }
}
