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

function getInitialDevSession() {
  if (!import.meta.env.DEV) return null
  try {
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

function PublicLandingPage({ theme, onToggleTheme }) {
  const [lang, setLang] = useState('en')
  const [publicProducts, setPublicProducts] = useState(null)
  const [publicSettings, setPublicSettings] = useState(null)
  const [focusedCatalogProduct, setFocusedCatalogProduct] = useState('pke')
  const [selectedQuoteCommodity, setSelectedQuoteCommodity] = useState(
    'Palm Kernel Expeller / Palm Kernel Meal (PKM)',
  )

  useEffect(() => {
    let cancelled = false
    fetchPublicSiteData()
      .then((data) => {
        if (cancelled) return
        if (Array.isArray(data?.products) && data.products.length > 0) {
          setPublicProducts(data.products)
          setFocusedCatalogProduct((prev) =>
            data.products.some((p) => p.id === prev) ? prev : data.products[0].id,
          )
          setSelectedQuoteCommodity((prev) =>
            data.products.some((p) => p.name === prev) ? prev : data.products[0].name,
          )
        }
        if (data?.settings) {
          setPublicSettings(data.settings)
        }
      })
      .catch(() => {
        // Silently keep bundled default seed data when running without Cloudflare Functions
      })
    return () => {
      cancelled = true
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
      if (lenis) {
        lenis.scrollTo(top, { duration: 0.45 })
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
          onInspectProduct={setFocusedCatalogProduct}
        />
        <WhyChooseSection lang={lang} />
        <ProductCatalogSection
          lang={lang}
          products={publicProducts}
          activeProductId={focusedCatalogProduct}
          onActiveProductChange={setFocusedCatalogProduct}
          onSelectForQuote={setSelectedQuoteCommodity}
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
  const [pathname, setPathname] = useState(() =>
    normalizePath(window.location.pathname),
  )
  const [adminSession, setAdminSession] = useState(getInitialDevSession)
  const [sessionChecked, setSessionChecked] = useState(() => {
    const initialPath = normalizePath(window.location.pathname)
    return !(
      initialPath === '/login' ||
      initialPath === '/admin' ||
      initialPath.startsWith('/admin/') ||
      initialPath === '/dashboard'
    )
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

  const isLoginRoute = pathname === '/login'
  const isAdminRoute =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/dashboard'

  // Verify real D1 HttpOnly cookie session when entering /login or /admin
  useEffect(() => {
    if (!isLoginRoute && !isAdminRoute) return
    if (sessionChecked) return

    let cancelled = false
    fetchAdminSession()
      .then((data) => {
        if (cancelled) return
        if (data?.user) {
          setAdminSession(data.user)
        } else {
          setAdminSession(null)
        }
        setSessionChecked(true)
      })
      .catch((err) => {
        if (cancelled) return
        if (!(import.meta.env.DEV && err?.isUnavailable)) {
          setAdminSession(null)
        }
        setSessionChecked(true)
      })

    return () => {
      cancelled = true
    }
  }, [isLoginRoute, isAdminRoute, sessionChecked])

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
      if (import.meta.env.DEV) {
        try {
          const serialized = JSON.stringify(sessionPayload)
          if (rememberMe) {
            window.localStorage.setItem(SESSION_STORAGE_KEY, serialized)
            window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
          } else {
            window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized)
            window.localStorage.removeItem(SESSION_STORAGE_KEY)
          }
        } catch {
          // Ignore storage write errors
        }
      }
      navigate('/admin', { replace: true })
    },
    [navigate],
  )

  const handleLogout = useCallback(() => {
    logoutAdmin().catch(() => {})
    setAdminSession(null)
    setSessionChecked(true)
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
      window.localStorage.removeItem(SESSION_STORAGE_KEY)
    } catch {
      // Ignore storage clear errors
    }
    navigate('/login', { replace: true })
  }, [navigate])

  // Sync URL bar cleanly once session check completes
  useEffect(() => {
    if (!sessionChecked) return
    if (isAdminRoute && !adminSession) {
      window.history.replaceState(null, '', '/login')
    } else if (isLoginRoute && adminSession) {
      window.history.replaceState(null, '', '/admin')
    }
  }, [sessionChecked, isAdminRoute, isLoginRoute, adminSession])

  if (isLoginRoute || isAdminRoute) {
    if (!sessionChecked) {
      return <AdminRouteFallback lang={adminLang} />
    }

    if (adminSession) {
      return (
        <Suspense fallback={<AdminRouteFallback lang={adminLang} />}>
          <AdminDashboardPage
            session={adminSession}
            pathname={isLoginRoute ? '/admin' : pathname}
            lang={adminLang}
            onToggleLang={handleToggleAdminLang}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onLogout={handleLogout}
            onViewWebsite={() => navigate('/')}
            onNavigate={navigate}
          />
        </Suspense>
      )
    }

    return (
      <Suspense fallback={<AdminRouteFallback lang={adminLang} />}>
        <AdminLoginPage
          lang={adminLang}
          onLoginSuccess={handleLoginSuccess}
          onBackHome={() => navigate('/')}
          onPrepareDashboard={loadAdminDashboard}
        />
      </Suspense>
    )
  }

  return <PublicLandingPage theme={theme} onToggleTheme={handleToggleTheme} />
}

export default App
