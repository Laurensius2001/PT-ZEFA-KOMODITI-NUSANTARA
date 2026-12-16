import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import logoImg from './assets/logo.png'
import Navbar from './components/Navbar'
import Preloader from './components/Preloader'
import HeroSection from './components/HeroSection'
import ProductsSection from './components/ProductsSection'
import WhyChooseSection from './components/WhyChooseSection'
import ProductCatalogSection from './components/ProductCatalogSection'
import AboutSection from './components/AboutSection'
import SustainabilitySection from './components/SustainabilitySection'
import ExportSection from './components/ExportSection'
import ContactSection from './components/ContactSection'
import Footer from './components/Footer'
import {
  CONTENT_SYNC_CHANNEL,
  fetchAdminSession,
  fetchPublicSiteData,
  logoutAdmin,
} from './lib/apiClient'

const loadAdminLogin = () => import('./components/AdminLoginPage')
const loadAdminDashboard = () => import('./components/AdminDashboardPage')

const AdminLoginPage = lazy(loadAdminLogin)
const AdminDashboardPage = lazy(loadAdminDashboard)

gsap.registerPlugin(ScrollTrigger)
gsap.config({ force3D: true })

const SESSION_STORAGE_KEY = 'zefa-admin-session'
const ADMIN_LANG_STORAGE_KEY = 'zefa-admin-lang'
const LEGACY_ADMIN_ACTIVE_HINT_KEY = 'zefa-admin-logged-in'
const ADMIN_TAB_LOCK_KEY = 'zefa-admin-tab-locked'
const PUBLIC_PREVIEW_TAB_KEY = 'zefa-public-preview-tab'
const LAST_ACTIVITY_KEY = 'zefa-admin-last-activity'
const AUTH_SYNC_CHANNEL = 'zefa-auth-sync'
const IDLE_TIMEOUT_MS = 30 * 60 * 1000 // 30 minutes auto-logout on inactivity
const IDLE_CHECK_INTERVAL_MS = 15 * 1000 // Check every 15s
const ACTIVITY_WRITE_THROTTLE_MS = 10 * 1000 // Persist activity at most every 10s

function normalizePath(rawPath) {
  if (!rawPath || rawPath === '/') return '/'
  return rawPath.replace(/\/+$/, '').toLowerCase()
}

function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem('zefa-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Fallback to dark mode if storage is unavailable
  }
  return 'dark'
}

function getInitialAdminLang() {
  try {
    const saved = window.localStorage.getItem(ADMIN_LANG_STORAGE_KEY)
    if (saved === 'en' || saved === 'id') return saved
  } catch {
    // Fallback to English on first visit
  }
  return 'en'
}

function readLastActivityAt() {
  try {
    const raw = window.localStorage.getItem(LAST_ACTIVITY_KEY)
    const ts = Number(raw)
    return Number.isFinite(ts) && ts > 0 ? ts : 0
  } catch {
    return 0
  }
}

function writeLastActivityAt(ts = Date.now()) {
  try {
    window.localStorage.setItem(LAST_ACTIVITY_KEY, String(ts))
  } catch {
    // Ignore storage write errors
  }
}

function clearLastActivityAt() {
  try {
    window.localStorage.removeItem(LAST_ACTIVITY_KEY)
  } catch {
    // Ignore storage clear errors
  }
}

function isIdleExpiredNow() {
  const lastAt = readLastActivityAt()
  if (!lastAt) return false
  return Date.now() - lastAt >= IDLE_TIMEOUT_MS
}

function getInitialDevSession() {
  if (!import.meta.env.DEV) return null
  try {
    if (isIdleExpiredNow()) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
      window.localStorage.removeItem(SESSION_STORAGE_KEY)
      clearLastActivityAt()
      return null
    }
    const raw =
      window.sessionStorage.getItem(SESSION_STORAGE_KEY) ||
      window.localStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.email === 'string') return parsed
  } catch {
    // Ignore storage read errors
  }
  return null
}

function hasAdminTabLock() {
  try {
    // Clear legacy cross-tab key so new tabs to "/" always open the public website
    window.localStorage.removeItem(LEGACY_ADMIN_ACTIVE_HINT_KEY)
    return window.sessionStorage.getItem(ADMIN_TAB_LOCK_KEY) === '1'
  } catch {
    return false
  }
}

function setAdminTabLock(locked) {
  try {
    if (locked) {
      window.sessionStorage.setItem(ADMIN_TAB_LOCK_KEY, '1')
    } else {
      window.sessionStorage.removeItem(ADMIN_TAB_LOCK_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

function initAndReadPublicPreviewTab() {
  try {
    const url = new URL(window.location.href)
    if (url.searchParams.get('preview') === 'site') {
      window.sessionStorage.setItem(PUBLIC_PREVIEW_TAB_KEY, '1')
      window.sessionStorage.removeItem(ADMIN_TAB_LOCK_KEY)
      url.searchParams.delete('preview')
      const cleanUrl = `${normalizePath(url.pathname)}${url.hash || ''}`
      window.history.replaceState(null, '', cleanUrl)
      return true
    }
    return window.sessionStorage.getItem(PUBLIC_PREVIEW_TAB_KEY) === '1'
  } catch {
    return false
  }
}

function broadcastAuthEvent(type, reason = '') {
  try {
    if ('BroadcastChannel' in window) {
      const ch = new window.BroadcastChannel(AUTH_SYNC_CHANNEL)
      ch.postMessage({ type, reason })
      ch.close()
    }
  } catch {
    // Ignore BroadcastChannel errors
  }
}

function PublicLandingPage({ theme, onToggleTheme }) {
  const [lang, setLang] = useState('en')
  const [publicProducts, setPublicProducts] = useState(null)
  const [publicSettings, setPublicSettings] = useState(null)
  const [focusedCatalogProduct, setFocusedCatalogProduct] = useState('pke')
  const [catalogInspectRequest, setCatalogInspectRequest] = useState(null)
  const [selectedQuoteCommodity, setSelectedQuoteCommodity] = useState(
    'Palm Kernel Expeller / Palm Kernel Meal (PKM)',
  )

  const handleInspectProduct = useCallback((productId) => {
    setFocusedCatalogProduct(productId)
    setCatalogInspectRequest((prev) => ({
      id: productId,
      signal: (prev?.signal || 0) + 1,
    }))
  }, [])

  useEffect(() => {
    let cancelled = false
    let lastFetchAt = 0

    const syncPublicData = (force = false) => {
      const now = Date.now()
      if (!force && now - lastFetchAt < 1500) return
      lastFetchAt = now

      fetchPublicSiteData()
        .then((data) => {
          if (cancelled) return
          if (Array.isArray(data?.products)) {
            setPublicProducts(data.products)
            if (data.products.length > 0) {
              setFocusedCatalogProduct((prev) =>
                data.products.some((p) => p.id === prev) ? prev : data.products[0].id,
              )
              setSelectedQuoteCommodity((prev) =>
                data.products.some((p) => p.name === prev) ? prev : data.products[0].name,
              )
            }
          }
          if (data?.settings) {
            setPublicSettings(data.settings)
          }
        })
        .catch(() => {
          // Silently keep bundled default seed data when offline
        })
    }

    syncPublicData(true)

    let channel = null
    try {
      if ('BroadcastChannel' in window) {
        channel = new window.BroadcastChannel(CONTENT_SYNC_CHANNEL)
        channel.onmessage = () => syncPublicData(true)
      }
    } catch {
      // Ignore BroadcastChannel unavailability
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncPublicData(false)
      }
    }

    const handleFocus = () => syncPublicData(false)
    const handleStorage = (event) => {
      if (event.key === 'zefa-dev-products' || event.key === 'zefa-dev-settings') {
        syncPublicData(true)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleFocus)
    window.addEventListener('storage', handleStorage)

    return () => {
      cancelled = true
      channel?.close()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const lenis = prefersReducedMotion
      ? null
      : new Lenis({
          duration: 1.05,
          smoothWheel: true,
        })

    const update = (time) => {
      lenis?.raf(time * 1000)
    }

    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(update)
      gsap.ticker.lagSmoothing(0)
    }

    const handleAnchorClick = (event) => {
      const anchor = event.target.closest('a[href^="#"]')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href || href === '#') return
      const target = document.querySelector(href)
      if (target) {
        event.preventDefault()
        if (lenis) {
          lenis.scrollTo(target, { offset: -72 })
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }
    }

    const handleProgrammaticScroll = (event) => {
      const top = event.detail?.top
      if (typeof top !== 'number') return
      const duration = typeof event.detail?.duration === 'number' ? event.detail.duration : 0.45
      if (lenis) {
        lenis.scrollTo(top, {
          duration,
          easing: (t) => 1 - Math.pow(1 - t, 3),
        })
      } else {
        window.scrollTo({ top, behavior: 'smooth' })
      }
    }

    document.addEventListener('click', handleAnchorClick)
    window.addEventListener('zefa:scrollTo', handleProgrammaticScroll)

    return () => {
      document.removeEventListener('click', handleAnchorClick)
      window.removeEventListener('zefa:scrollTo', handleProgrammaticScroll)
      if (lenis) {
        gsap.ticker.remove(update)
        lenis.off('scroll', ScrollTrigger.update)
        lenis.destroy()
      }
    }
  }, [])

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'id' : 'en'))
  }, [])

  return (
    <div className="zefa-app-shell min-h-screen w-full bg-obsidian text-cream">
      <Preloader />
      <Navbar
        lang={lang}
        onToggleLang={handleToggleLang}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />
      <main>
        <HeroSection lang={lang} theme={theme} />
        <ProductsSection
          lang={lang}
          products={publicProducts}
          onInspectProduct={handleInspectProduct}
        />
        <WhyChooseSection lang={lang} />
        <ProductCatalogSection
          lang={lang}
          products={publicProducts}
          settings={publicSettings}
          activeProductId={focusedCatalogProduct}
          inspectRequest={catalogInspectRequest}
          onActiveProductChange={setFocusedCatalogProduct}
        />
        <AboutSection lang={lang} />
        <SustainabilitySection lang={lang} />
        <ExportSection lang={lang} theme={theme} />
        <ContactSection
          lang={lang}
          products={publicProducts}
          settings={publicSettings}
          selectedCommodity={selectedQuoteCommodity}
          onCommodityChange={setSelectedQuoteCommodity}
        />
      </main>
      <Footer lang={lang} settings={publicSettings} />
    </div>
  )
}

function AdminRouteFallback({ lang = 'en' }) {
  return (
    <div className="zefa-admin-entry-loader">
      <img
        src={logoImg}
        alt="PT ZEFA KOMODITI NUSANTARA"
        width="440"
        height="325"
        className="zefa-logo-glow h-14 w-auto object-contain"
      />
      <div className="zefa-admin-loader-track mt-6">
        <div className="zefa-admin-loader-bar" />
      </div>
      <p className="mt-3.5 text-[10.5px] font-medium tracking-[0.24em] text-gold-antique uppercase">
        {lang === 'id' ? 'Menyiapkan Panel Admin...' : 'Preparing Admin Console...'}
      </p>
    </div>
  )
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme)
  const [adminLang, setAdminLang] = useState(getInitialAdminLang)
  const [isPublicPreviewTab] = useState(initAndReadPublicPreviewTab)
  const [isTabLockedToAdmin, setIsTabLockedToAdmin] = useState(hasAdminTabLock)
  const [loginNotice, setLoginNotice] = useState('')
  const [pathname, setPathname] = useState(() =>
    normalizePath(window.location.pathname),
  )
  const [adminSession, setAdminSession] = useState(getInitialDevSession)
  const [sessionChecked, setSessionChecked] = useState(() => {
    const initialPath = normalizePath(window.location.pathname)
    const isAuthOrAdminPath =
      initialPath === '/login' ||
      initialPath === '/admin' ||
      initialPath.startsWith('/admin/') ||
      initialPath === '/dashboard'
    // Only check session on public path if THIS SAME TAB was locked to admin (not a brand-new tab)
    if (isAuthOrAdminPath) return false
    if (!isPublicPreviewTab && hasAdminTabLock()) return false
    return true
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      window.localStorage.setItem('zefa-theme', theme)
    } catch {
      // Ignore storage write errors
    }
  }, [theme])

  useEffect(() => {
    try {
      window.localStorage.setItem(ADMIN_LANG_STORAGE_KEY, adminLang)
    } catch {
      // Ignore storage write errors
    }
  }, [adminLang])

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Cross-tab logout synchronization so signing out in one tab immediately locks all admin tabs
  useEffect(() => {
    let channel = null
    try {
      if ('BroadcastChannel' in window) {
        channel = new window.BroadcastChannel(AUTH_SYNC_CHANNEL)
        channel.onmessage = (event) => {
          if (event.data?.type === 'logout') {
            setAdminSession(null)
            setSessionChecked(true)
            setAdminTabLock(false)
            setIsTabLockedToAdmin(false)
            if (event.data?.reason === 'idle') {
              setLoginNotice('idle')
            }
            const cur = normalizePath(window.location.pathname)
            if (cur === '/admin' || cur.startsWith('/admin/') || cur === '/dashboard') {
              window.history.replaceState(null, '', '/login')
              setPathname('/login')
            }
          }
        }
      }
    } catch {
      // Ignore BroadcastChannel unavailability
    }
    return () => channel?.close()
  }, [])

  const isLoginRoute = pathname === '/login'
  const isAdminRootRoute = pathname === '/admin'
  const isForcedAdminSubRoute =
    pathname.startsWith('/admin/') || pathname === '/dashboard'
  const isAdminRoute = isAdminRootRoute || isForcedAdminSubRoute

  // Verify real D1 HttpOnly cookie session whenever required
  useEffect(() => {
    if (sessionChecked) return

    let cancelled = false
    fetchAdminSession()
      .then((data) => {
        if (cancelled) return
        if (data?.user) {
          if (isIdleExpiredNow()) {
            logoutAdmin().catch(() => {})
            clearLastActivityAt()
            setAdminSession(null)
            setAdminTabLock(false)
            setIsTabLockedToAdmin(false)
            setLoginNotice('idle')
          } else {
            setAdminSession(data.user)
            writeLastActivityAt()
            setAdminTabLock(true)
            setIsTabLockedToAdmin(true)
          }
        } else {
          setAdminSession(null)
          setAdminTabLock(false)
          setIsTabLockedToAdmin(false)
        }
        setSessionChecked(true)
      })
      .catch((err) => {
        if (cancelled) return
        if (!(import.meta.env.DEV && err?.isUnavailable)) {
          setAdminSession(null)
          setAdminTabLock(false)
          setIsTabLockedToAdmin(false)
          if (err?.status === 401 && /inactivity/i.test(err?.message || '')) {
            setLoginNotice('idle')
          }
        }
        setSessionChecked(true)
      })

    return () => {
      cancelled = true
    }
  }, [sessionChecked])

  const navigate = useCallback((to, { replace = false } = {}) => {
    const nextPath = normalizePath(to)
    if (replace) {
      window.history.replaceState(null, '', nextPath)
    } else {
      window.history.pushState(null, '', nextPath)
    }
    setPathname(nextPath)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const handleToggleAdminLang = useCallback(() => {
    setAdminLang((prev) => (prev === 'en' ? 'id' : 'en'))
  }, [])

  const handleLoginSuccess = useCallback(
    ({ email, displayName, role, rememberMe }) => {
      const sessionPayload = { email, displayName, role }
      setAdminSession(sessionPayload)
      setSessionChecked(true)
      setLoginNotice('')
      setAdminTabLock(true)
      setIsTabLockedToAdmin(true)
      writeLastActivityAt()
      try {
        window.sessionStorage.removeItem(PUBLIC_PREVIEW_TAB_KEY)
        if (import.meta.env.DEV) {
          const serialized = JSON.stringify(sessionPayload)
          if (rememberMe) {
            window.localStorage.setItem(SESSION_STORAGE_KEY, serialized)
            window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
          } else {
            window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized)
            window.localStorage.removeItem(SESSION_STORAGE_KEY)
          }
        }
      } catch {
        // Ignore storage write errors
      }
      navigate('/admin/overview', { replace: true })
    },
    [navigate],
  )

  const handleLogout = useCallback(
    (options) => {
      const reason = typeof options === 'object' && options?.reason ? options.reason : ''
      logoutAdmin().catch(() => {})
      setAdminSession(null)
      setSessionChecked(true)
      setAdminTabLock(false)
      setIsTabLockedToAdmin(false)
      setLoginNotice(reason === 'idle' ? 'idle' : '')
      clearLastActivityAt()
      try {
        window.localStorage.removeItem(LEGACY_ADMIN_ACTIVE_HINT_KEY)
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
        window.localStorage.removeItem(SESSION_STORAGE_KEY)
      } catch {
        // Ignore storage clear errors
      }
      broadcastAuthEvent('logout', reason)
      navigate('/login', { replace: true })
    },
    [navigate],
  )

  const handleSessionUpdate = useCallback((updatedUser) => {
    setAdminSession((prev) => {
      const next = { ...(prev || {}), ...updatedUser }
      if (import.meta.env.DEV) {
        try {
          const serialized = JSON.stringify(next)
          if (window.localStorage.getItem(SESSION_STORAGE_KEY)) {
            window.localStorage.setItem(SESSION_STORAGE_KEY, serialized)
          }
          if (window.sessionStorage.getItem(SESSION_STORAGE_KEY)) {
            window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized)
          }
        } catch {
          // Ignore storage errors
        }
      }
      return next
    })
  }, [])

  // Lock THIS SAME TAB inside Admin Console if it was already in Admin (so stripping /admin/* to / bounces back),
  // while any brand-new tab opened to "/" always loads the public website normally.
  const shouldLockAdminToConsole =
    Boolean(adminSession) &&
    !isAdminRoute &&
    !isLoginRoute &&
    isTabLockedToAdmin &&
    !isPublicPreviewTab

  const isViewingAdminConsole = Boolean(
    sessionChecked && adminSession && (isAdminRoute || isLoginRoute || shouldLockAdminToConsole),
  )

  // Ensure the tab lock is persisted to sessionStorage whenever this tab enters the authenticated Admin Console
  useEffect(() => {
    if (!isViewingAdminConsole) return
    setAdminTabLock(true)
    if (!readLastActivityAt()) {
      writeLastActivityAt()
    }
  }, [isViewingAdminConsole])

  // Idle Auto-Logout after 30 minutes of inactivity (works in both local dev & Cloudflare Pages)
  useEffect(() => {
    if (!isViewingAdminConsole) return

    let lastRecordedAt = readLastActivityAt() || Date.now()
    writeLastActivityAt(lastRecordedAt)

    const markActivity = () => {
      const now = Date.now()
      if (now - lastRecordedAt >= ACTIVITY_WRITE_THROTTLE_MS) {
        lastRecordedAt = now
        writeLastActivityAt(now)
      }
    }

    const checkIdle = () => {
      const storedLast = readLastActivityAt() || lastRecordedAt
      if (Date.now() - storedLast >= IDLE_TIMEOUT_MS) {
        handleLogout({ reason: 'idle' })
      }
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        checkIdle()
      }
    }

    const activityEvents = ['pointerdown', 'keydown', 'mousemove', 'scroll', 'touchstart']
    activityEvents.forEach((evt) =>
      window.addEventListener(evt, markActivity, { passive: true }),
    )
    document.addEventListener('visibilitychange', handleVisibilityOrFocus)
    window.addEventListener('focus', checkIdle)
    const timer = window.setInterval(checkIdle, IDLE_CHECK_INTERVAL_MS)

    return () => {
      activityEvents.forEach((evt) => window.removeEventListener(evt, markActivity))
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus)
      window.removeEventListener('focus', checkIdle)
      window.clearInterval(timer)
    }
  }, [isViewingAdminConsole, handleLogout])

  // Sync URL bar strictly according to security policy once session check completes
  useEffect(() => {
    if (!sessionChecked) return

    if (!adminSession) {
      // Unauthenticated: /admin -> /login, forced sub-routes (/admin/products, /dashboard, etc.) -> /
      if (isAdminRootRoute) {
        window.history.replaceState(null, '', '/login')
      } else if (isForcedAdminSubRoute) {
        window.history.replaceState(null, '', '/')
      }
      return
    }

    // Authenticated admin: lock inside /admin/* unless explicitly opened via View Site preview tab
    if (shouldLockAdminToConsole || isLoginRoute || pathname === '/admin' || pathname === '/dashboard') {
      window.history.replaceState(null, '', '/admin/overview')
    }
  }, [
    sessionChecked,
    adminSession,
    isLoginRoute,
    isAdminRootRoute,
    isForcedAdminSubRoute,
    shouldLockAdminToConsole,
    pathname,
  ])

  // Show sleek loader while verifying active session on protected or locked routes
  if (!sessionChecked) {
    return <AdminRouteFallback lang={adminLang} />
  }

  // Authenticated Admin locked inside Console (unless this tab is an explicit View Site preview tab)
  if (adminSession && (isAdminRoute || isLoginRoute || shouldLockAdminToConsole)) {
    const resolvedAdminPath =
      isLoginRoute || shouldLockAdminToConsole || pathname === '/admin' || pathname === '/dashboard'
        ? '/admin/overview'
        : pathname

    return (
      <Suspense fallback={<AdminRouteFallback lang={adminLang} />}>
        <AdminDashboardPage
          session={adminSession}
          pathname={resolvedAdminPath}
          lang={adminLang}
          onToggleLang={handleToggleAdminLang}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLogout={handleLogout}
          onSessionUpdate={handleSessionUpdate}
          onNavigate={navigate}
        />
      </Suspense>
    )
  }

  // Unauthenticated: ONLY /login and exact /admin show Login page; forced /admin/* routes drop to Public /
  if (!adminSession && (isLoginRoute || isAdminRootRoute)) {
    return (
      <Suspense fallback={<AdminRouteFallback lang={adminLang} />}>
        <AdminLoginPage
          lang={adminLang}
          sessionNotice={loginNotice}
          onLoginSuccess={handleLoginSuccess}
          onBackHome={() => {
            setLoginNotice('')
            navigate('/')
          }}
          onPrepareDashboard={loadAdminDashboard}
        />
      </Suspense>
    )
  }

  return <PublicLandingPage theme={theme} onToggleTheme={handleToggleTheme} />
}

export default App
