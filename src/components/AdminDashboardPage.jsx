import { useEffect, useMemo, useRef, useState } from 'react'
import logoImg from '../assets/logo.png'
import { ADMIN_I18N } from '../data/adminI18n'
import { resolveProductImage } from '../data/productAssets'
import {
  INITIAL_ADMIN_PRODUCTS,
  INITIAL_INQUIRIES,
  INITIAL_SITE_SETTINGS,
} from '../data/adminSeedData'
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminBootstrap,
  reorderAdminProducts,
  updateAdminInquiryStatus,
  updateAdminProduct,
  updateAdminSettings,
} from '../lib/apiClient'
import { buildInquiryReplyWhatsappUrl } from '../lib/whatsapp'
import AdminProductFormPage from './AdminProductFormPage'
import AdminProfilePage from './AdminProfilePage'

function NavIcon({ id }) {
  if (id === 'overview') {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="11.5" y="2.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="2.5" y="11.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="11.5" y="11.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    )
  }
  if (id === 'products') {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M10 2.5 17 6.2v7.6L10 17.5 3 13.8V6.2L10 2.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M3 6.2 10 10l7-3.8M10 10v7.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (id === 'contact') {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M4.5 3.5h3l1.3 3.4-1.8 1.4a10 10 0 0 0 4.7 4.7l1.4-1.8 3.4 1.3v3a1.5 1.5 0 0 1-1.6 1.5C8.5 16.5 3.5 11.5 3 5.1a1.5 1.5 0 0 1 1.5-1.6Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.5" y="4" width="15" height="12" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="m3.5 5.5 6.5 5 6.5-5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const TAB_ROUTE_MAP = {
  overview: '/admin/overview',
  products: '/admin/products',
  contact: '/admin/contact',
  inquiries: '/admin/inquiries',
  profile: '/admin/profile',
}

function resolveTabFromPathname(pathname) {
  if (pathname === '/admin/products' || pathname.startsWith('/admin/products/')) {
    return 'products'
  }
  if (pathname === '/admin/contact') return 'contact'
  if (pathname === '/admin/inquiries') return 'inquiries'
  if (pathname === '/admin/profile') return 'profile'
  return 'overview'
}

function AdminDashboardPage({
  session,
  pathname = '/admin/overview',
  lang = 'en',
  onToggleLang,
  theme = 'dark',
  onToggleTheme,
  onLogout,
  onSessionUpdate,
  onNavigate,
}) {
  const t = ADMIN_I18N[lang] || ADMIN_I18N.en
  const navItems = [
    { id: 'overview', label: t.nav.overview },
    { id: 'products', label: t.nav.products },
    { id: 'contact', label: t.nav.contact },
    { id: 'inquiries', label: t.nav.inquiries },
  ]

  const activeTab = resolveTabFromPathname(pathname)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [entryLoaderPhase, setEntryLoaderPhase] = useState('visible') // 'visible' | 'fading' | 'done'
  const [isSavingProduct, setIsSavingProduct] = useState(false)
  const [isSavingSettings, setIsSavingSettings] = useState(false)
  const [isDeletingProduct, setIsDeletingProduct] = useState(false)
  const profileMenuRef = useRef(null)
  const mobileFilterRef = useRef(null)

  const [products, setProducts] = useState(INITIAL_ADMIN_PRODUCTS)
  const [settings, setSettings] = useState(INITIAL_SITE_SETTINGS)
  const [inquiries, setInquiries] = useState(INITIAL_INQUIRIES)
  const [selectedInquiryId, setSelectedInquiryId] = useState(INITIAL_INQUIRIES[0]?.id || null)

  // Load live D1 data while smooth entry loader is visible (zero flash/blink)
  useEffect(() => {
    let cancelled = false
    let doneTimer = null
    const startedAt = Date.now()

    const loadAdminData = async () => {
      try {
        const data = await fetchAdminBootstrap()
        if (cancelled) return
        if (Array.isArray(data.products)) setProducts(data.products)
        if (data.settings) setSettings(data.settings)
        if (Array.isArray(data.inquiries)) {
          setInquiries(data.inquiries)
          setSelectedInquiryId(data.inquiries[0]?.id || null)
        }
      } catch (err) {
        if (cancelled) return
        if (err?.status === 401) {
          onLogout?.()
          return
        }
      }

      if (cancelled) return
      const elapsed = Date.now() - startedAt
      const remaining = Math.max(0, 420 - elapsed)
      window.setTimeout(() => {
        if (cancelled) return
        setEntryLoaderPhase('fading')
        doneTimer = window.setTimeout(() => {
          if (!cancelled) setEntryLoaderPhase('done')
        }, 420)
      }, remaining)
    }

    loadAdminData()

    return () => {
      cancelled = true
      if (doneTimer) window.clearTimeout(doneTimer)
    }
  }, [onLogout])

  useEffect(() => {
    if (!profileMenuOpen) return
    const handleOutsideClick = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [profileMenuOpen])

  useEffect(() => {
    if (!mobileFilterOpen) return
    const handleOutsideClick = (event) => {
      if (mobileFilterRef.current && !mobileFilterRef.current.contains(event.target)) {
        setMobileFilterOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [mobileFilterOpen])

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [draggedId, setDraggedId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [inquiryFilter, setInquiryFilter] = useState('all')
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const isCreateProductRoute = pathname === '/admin/products/new'
  const editProductMatch = pathname.startsWith('/admin/products/edit/')
    ? decodeURIComponent(pathname.slice('/admin/products/edit/'.length))
    : null
  const editingProduct = editProductMatch
    ? products.find((item) => item.id === editProductMatch) || null
    : null
  const isProductFormPage = isCreateProductRoute || Boolean(editingProduct)

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type })
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
    }, 3400)
  }

  const activeProductsCount = useMemo(
    () => products.filter((item) => item.active).length,
    [products],
  )
  const unreadInquiriesCount = useMemo(
    () => inquiries.filter((item) => item.status === 'new').length,
    [inquiries],
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((item) => {
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && item.active) ||
        (statusFilter === 'hidden' && !item.active)
      if (!matchesStatus) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.categoryId.toLowerCase().includes(q) ||
        item.categoryEn.toLowerCase().includes(q)
      )
    })
  }, [products, searchQuery, statusFilter])

  const isDragEnabled = !searchQuery.trim() && statusFilter === 'all'

  const filteredInquiries = useMemo(() => {
    if (inquiryFilter === 'all') return inquiries
    return inquiries.filter((item) => item.status === inquiryFilter)
  }, [inquiries, inquiryFilter])

  const selectedInquiry = useMemo(
    () =>
      filteredInquiries.find((item) => item.id === selectedInquiryId) ||
      filteredInquiries[0] ||
      null,
    [filteredInquiries, selectedInquiryId],
  )

  const handleOpenCreateProduct = () => {
    onNavigate?.('/admin/products/new')
  }

  const handleOpenEditProduct = (product) => {
    onNavigate?.(`/admin/products/edit/${encodeURIComponent(product.id)}`)
  }

  const handleCloseProductForm = () => {
    onNavigate?.('/admin/products')
  }

  const handleSaveProduct = async (savedProduct, isEditing) => {
    if (isSavingProduct) return
    setIsSavingProduct(true)
    try {
      const response = isEditing
        ? await updateAdminProduct(savedProduct.id, savedProduct)
        : await createAdminProduct(savedProduct)
      const persisted = response.product
      if (isEditing) {
        setProducts((prev) => prev.map((item) => (item.id === persisted.id ? persisted : item)))
        showToast(t.toasts.productUpdated(persisted.shortName))
      } else {
        setProducts((prev) => [...prev, persisted])
        showToast(t.toasts.productAdded(persisted.shortName))
      }
      onNavigate?.('/admin/products')
    } catch (err) {
      if (err?.status === 401) {
        onLogout?.()
        return
      }
      if (import.meta.env.DEV && err?.isUnavailable) {
        if (isEditing) {
          setProducts((prev) =>
            prev.map((item) => (item.id === savedProduct.id ? savedProduct : item)),
          )
          showToast(t.toasts.productUpdated(savedProduct.shortName))
        } else {
          setProducts((prev) => [...prev, savedProduct])
          showToast(t.toasts.productAdded(savedProduct.shortName))
        }
        onNavigate?.('/admin/products')
      } else {
        showToast(err?.message || 'Failed to save product.', 'error')
      }
    } finally {
      setIsSavingProduct(false)
    }
  }

  const handleToggleProductActive = async (productId) => {
    const target = products.find((item) => item.id === productId)
    if (!target) return
    const nextActive = !target.active

    setProducts((prev) =>
      prev.map((item) =>
        item.id === productId
          ? { ...item, active: nextActive, updatedAt: t.productForm.justNow }
          : item,
      ),
    )

    try {
      await updateAdminProduct(productId, { ...target, active: nextActive })
      showToast(t.toasts.visibilityUpdated)
    } catch (err) {
      if (err?.status === 401) {
        onLogout?.()
        return
      }
      if (import.meta.env.DEV && err?.isUnavailable) {
        showToast(t.toasts.visibilityUpdated)
      } else {
        setProducts((prev) =>
          prev.map((item) => (item.id === productId ? target : item)),
        )
        showToast(err?.message || 'Failed to update product status.', 'error')
      }
    }
  }

  const handleDragStart = (event, productId) => {
    if (!isDragEnabled) return
    setDraggedId(productId)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', productId)
  }

  const handleDragOver = (event, productId) => {
    if (!isDragEnabled || !draggedId) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (dragOverId !== productId) {
      setDragOverId(productId)
    }
  }

  const handleDrop = async (event, targetId) => {
    event.preventDefault()
    if (!isDragEnabled || !draggedId || draggedId === targetId) {
      setDraggedId(null)
      setDragOverId(null)
      return
    }

    const previousOrder = products
    const fromIndex = previousOrder.findIndex((item) => item.id === draggedId)
    const toIndex = previousOrder.findIndex((item) => item.id === targetId)
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
      setDraggedId(null)
      setDragOverId(null)
      return
    }

    const reordered = [...previousOrder]
    const [moved] = reordered.splice(fromIndex, 1)
    reordered.splice(toIndex, 0, moved)

    setProducts(reordered)
    setDraggedId(null)
    setDragOverId(null)

    try {
      await reorderAdminProducts(reordered.map((item) => item.id))
      showToast(t.toasts.orderUpdated)
    } catch (err) {
      if (err?.status === 401) {
        onLogout?.()
        return
      }
      if (import.meta.env.DEV && err?.isUnavailable) {
        showToast(t.toasts.orderUpdated)
      } else {
        setProducts(previousOrder)
        showToast(err?.message || 'Failed to reorder products.', 'error')
      }
    }
  }

  const handleDragEnd = () => {
    setDraggedId(null)
    setDragOverId(null)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeletingProduct) return
    const target = deleteTarget
    setIsDeletingProduct(true)
    try {
      await deleteAdminProduct(target.id)
      setProducts((prev) => prev.filter((item) => item.id !== target.id))
      showToast(t.toasts.productDeleted(target.shortName))
      setDeleteTarget(null)
    } catch (err) {
      if (err?.status === 401) {
        onLogout?.()
        return
      }
      if (import.meta.env.DEV && err?.isUnavailable) {
        setProducts((prev) => prev.filter((item) => item.id !== target.id))
        showToast(t.toasts.productDeleted(target.shortName))
        setDeleteTarget(null)
      } else {
        showToast(err?.message || 'Failed to delete product.', 'error')
      }
    } finally {
      setIsDeletingProduct(false)
    }
  }

  const handleSaveSettings = async (event) => {
    event.preventDefault()
    if (isSavingSettings) return
    setIsSavingSettings(true)
    try {
      const response = await updateAdminSettings(settings)
      if (response?.settings) setSettings(response.settings)
      showToast(t.toasts.contactSaved)
    } catch (err) {
      if (err?.status === 401) {
        onLogout?.()
        return
      }
      if (import.meta.env.DEV && err?.isUnavailable) {
        showToast(t.toasts.contactSaved)
      } else {
        showToast(err?.message || 'Failed to save contact settings.', 'error')
      }
    } finally {
      setIsSavingSettings(false)
    }
  }

  const handleToggleInquiryStatus = async (inquiryId) => {
    const target = inquiries.find((item) => item.id === inquiryId)
    if (!target) return
    const nextStatus = target.status === 'new' ? 'replied' : 'new'

    setInquiries((prev) =>
      prev.map((item) => (item.id === inquiryId ? { ...item, status: nextStatus } : item)),
    )

    try {
      await updateAdminInquiryStatus(inquiryId, nextStatus)
      showToast(t.toasts.inquiryUpdated)
    } catch (err) {
      if (err?.status === 401) {
        onLogout?.()
        return
      }
      if (import.meta.env.DEV && err?.isUnavailable) {
        showToast(t.toasts.inquiryUpdated)
      } else {
        setInquiries((prev) =>
          prev.map((item) => (item.id === inquiryId ? target : item)),
        )
        showToast(err?.message || 'Failed to update inquiry status.', 'error')
      }
    }
  }

  const handleSelectTab = (tabId) => {
    setMobileSidebarOpen(false)
    const targetRoute = TAB_ROUTE_MAP[tabId] || '/admin/overview'
    if (pathname !== targetRoute) {
      onNavigate?.(targetRoute)
    }
  }

  const getProductCategory = (item) => (lang === 'id' ? item.categoryId : item.categoryEn)
  const getProductSummary = (item) => (lang === 'id' ? item.summaryId : item.summaryEn)

  const effectiveTab = isProductFormPage ? 'products' : activeTab
  const breadcrumbItems = [
    {
      label: t.nav.home,
      isHome: true,
      onClick: () => handleSelectTab('overview'),
    },
    ...(isProductFormPage
      ? [
          {
            label: t.nav.products,
            onClick: handleCloseProductForm,
          },
          {
            label: isCreateProductRoute
              ? t.nav.addProductCrumb
              : editingProduct?.shortName || editingProduct?.name || t.nav.productFallback,
            current: true,
          },
        ]
      : activeTab === 'profile'
        ? [
            {
              label: t.nav.profileLink,
              current: true,
            },
          ]
        : [
            {
              label: navItems.find((item) => item.id === activeTab)?.label || t.nav.overview,
              current: true,
            },
          ]),
  ]

  return (
    <div className="zefa-admin-shell relative flex h-screen w-full overflow-hidden">
      {/* Smooth Non-Blinking Admin Entry Loader Overlay */}
      {entryLoaderPhase !== 'done' ? (
        <div
          aria-live="polite"
          className={`zefa-admin-entry-loader ${
            entryLoaderPhase === 'fading' ? 'zefa-admin-entry-loader--hiding' : ''
          }`}
        >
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
            {t.loader.preparing}
          </p>
        </div>
      ) : null}

      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Sidebar */}
      <aside
        className={`zefa-admin-sidebar fixed inset-y-0 left-0 z-50 flex h-full w-[272px] shrink-0 flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Brand + Nav */}
        <div className="flex flex-col overflow-y-auto px-5 py-6">
          <div className="flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-3">
              <img
                src={logoImg}
                alt="PT ZEFA KOMODITI NUSANTARA"
                width="440"
                height="325"
                className="zefa-logo-glow h-10 w-auto object-contain"
              />
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-gold-champagne uppercase">
                  PT ZEFA
                </p>
                <p className="text-[10.5px] tracking-[0.1em] text-sand/70 uppercase">
                  Admin Console
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="zefa-admin-icon-btn inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full lg:hidden"
              aria-label={t.nav.closeMenu}
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M5 5l10 10M15 5 5 15"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <div className="zefa-gold-hairline my-5 opacity-45" />

          <p className="px-3 text-[10px] font-medium tracking-[0.22em] text-gold-antique uppercase">
            {t.nav.menuLabel}
          </p>

          <nav className="mt-3 space-y-1.5" aria-label={t.nav.menuLabel}>
            {navItems.map((item) => {
              const isActive = effectiveTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`zefa-admin-nav-item flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[13px] font-medium ${
                    isActive ? 'zefa-admin-nav-item--active' : ''
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <NavIcon id={item.id} />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'products' ? (
                    <span className="zefa-admin-count-badge rounded-full px-2 py-0.5 text-[10.5px]">
                      {products.length}
                    </span>
                  ) : null}
                  {item.id === 'inquiries' && unreadInquiriesCount > 0 ? (
                    <span className="zefa-admin-count-badge zefa-admin-count-badge--gold rounded-full px-2 py-0.5 text-[10.5px]">
                      {unreadInquiriesCount}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </nav>

          {/* Company Portal Info Card */}
          <div className="zefa-admin-subpanel mt-7 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-gold-primary" />
              <span className="text-[10.5px] font-semibold tracking-[0.14em] text-gold-light uppercase">
                {t.nav.portalTitle}
              </span>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-sand/80">
              {t.nav.portalDescPrefix}
              <strong className="font-medium text-cream">PT ZEFA KOMODITI NUSANTARA</strong>.
            </p>
          </div>
        </div>

        {/* Sidebar Footer Actions */}
        <div className="border-t border-gold-primary/14 px-5 py-4">
          <div className="mb-3 flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-primary/35 bg-gold-primary/15 font-serif text-sm font-semibold text-gold-champagne">
              AZ
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-cream">
                {session?.displayName || 'Administrator PT ZEFA'}
              </p>
              <p className="truncate text-[11px] text-sand/70">
                {session?.email || 'admin@zefakomoditi.com'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <a
              href="/?preview=site"
              target="_blank"
              rel="noopener noreferrer"
              className="zefa-admin-ghost-btn cursor-pointer rounded-xl px-3 py-2 text-center text-[11.5px] font-medium"
            >
              {t.nav.viewWeb}
            </a>
            <button
              type="button"
              onClick={onLogout}
              className="zefa-admin-danger-btn cursor-pointer rounded-xl px-3 py-2 text-center text-[11.5px] font-medium"
            >
              {t.nav.logout}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Minimalist Fixed Top Navbar */}
        <header className="zefa-admin-topbar z-30 flex h-14 shrink-0 items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="zefa-admin-icon-btn inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl lg:hidden"
              aria-label={t.nav.openMenu}
            >
              <svg className="h-4.5 w-4.5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M3 5.5h14M3 10h14M3 14.5h14"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Bilingual Language Toggle (EN / ID) */}
            <button
              type="button"
              onClick={onToggleLang}
              className="zefa-lang-toggle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium tracking-[0.08em]"
              aria-label="Toggle admin language"
            >
              <span className={lang === 'en' ? 'text-gold-champagne' : 'text-sand/60'}>EN</span>
              <span className="text-gold-muted">/</span>
              <span className={lang === 'id' ? 'text-gold-champagne' : 'text-sand/60'}>ID</span>
            </button>

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              className="zefa-theme-toggle inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
              aria-label={theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark}
              title={theme === 'dark' ? t.nav.lightModeTitle : t.nav.darkModeTitle}
            >
              {theme === 'dark' ? (
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.5" />
                  <path
                    d="M10 2.2v1.8M10 16v1.8M2.2 10H4M16 10h1.8M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M15.5 4.5l-1.3 1.3M5.8 14.2l-1.3 1.3"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.6 6.6 0 1 0 8.4 8.4Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>

            {/* Circular Admin Avatar + Quick Profile Menu */}
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-label={t.nav.profileMenu}
                title={session?.displayName || 'Administrator PT ZEFA'}
                className="zefa-admin-avatar-btn inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
              >
                <svg className="h-4.5 w-4.5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="10" cy="7.2" r="3.1" stroke="currentColor" strokeWidth="1.45" />
                  <path
                    d="M4.2 16.5c.8-2.7 3-4.2 5.8-4.2s5 1.5 5.8 4.2"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                  />
                </svg>
              </button>

              {profileMenuOpen ? (
                <div className="zefa-admin-panel absolute right-0 mt-2.5 w-60 rounded-2xl p-2 shadow-2xl">
                  <div className="border-b border-gold-primary/14 px-3 py-2.5">
                    <p className="truncate text-xs font-semibold text-gold-champagne">
                      {session?.displayName || 'Administrator PT ZEFA'}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-sand/75">
                      {session?.email || 'admin@zefakomoditi.com'}
                    </p>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false)
                        handleSelectTab('profile')
                      }}
                      className={`zefa-admin-nav-item flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium ${
                        activeTab === 'profile' ? 'zefa-admin-nav-item--active' : ''
                      }`}
                    >
                      <span>{t.nav.profileLink}</span>
                    </button>
                    <a
                      href="/?preview=site"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setProfileMenuOpen(false)}
                      className="zefa-admin-nav-item flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium"
                    >
                      <span>{t.nav.viewPublicSite}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false)
                        onLogout?.()
                      }}
                      className="zefa-admin-danger-btn flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium"
                    >
                      <span>{t.nav.logout}</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {/* Full-Width Modern Breadcrumb Strip Below Navbar */}
        <nav
          aria-label="Breadcrumb"
          className="zefa-admin-breadcrumb shrink-0 px-5 py-2.5 sm:px-8"
        >
          <ol className="flex w-full flex-wrap items-center gap-1.5 text-xs">
            {breadcrumbItems.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 ? (
                  <svg
                    className="h-3.5 w-3.5 text-gold-antique/65"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m6 3.5 4.5 4.5L6 12.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}

                {crumb.current ? (
                  <span aria-current="page" className="font-medium text-gold-champagne">
                    {crumb.label}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={crumb.onClick}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sand/75 transition-colors hover:text-gold-champagne"
                  >
                    {crumb.isHome ? (
                      <svg
                        className="h-3.5 w-3.5 text-gold-light/85"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M2.5 7.2 8 2.5l5.5 4.7v5.3a1 1 0 0 1-1 1h-3v-3.5a1.5 1.5 0 0 0-3 0v3.5h-3a1 1 0 0 1-1-1V7.2Z"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : null}
                    <span>{crumb.label}</span>
                  </button>
                )}
              </li>
            ))}
          </ol>
        </nav>

        {/* Main Workspace Body */}
        {!isProductFormPage && activeTab === 'products' ? (
          <main className="flex min-h-0 w-full flex-1 flex-col px-4 pt-4 sm:px-8 sm:pt-7">
            {/* Locked Header Controls — Never shifts when scrolling cards */}
            <div className="shrink-0 pb-3.5 lg:pb-4">
              {/* Mobile Controls Layout (< lg) */}
              <div className="space-y-2.5 lg:hidden">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <svg
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sand/65"
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                      <path
                        d="m13.5 13.5 3.5 3.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.products.searchMobile}
                      className="zefa-admin-input w-full rounded-xl py-2.5 pr-4 pl-10 text-sm"
                    />
                  </div>

                  {/* Mobile Filter Icon + Dropdown */}
                  <div ref={mobileFilterRef} className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => setMobileFilterOpen((prev) => !prev)}
                      aria-expanded={mobileFilterOpen}
                      aria-label={t.products.filterStatusAria}
                      title={t.products.filterStatusAria}
                      className={`zefa-admin-icon-btn relative inline-flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-xl ${
                        statusFilter !== 'all' || mobileFilterOpen
                          ? 'border-gold-light/60 text-gold-champagne'
                          : ''
                      }`}
                    >
                      <svg className="h-4.5 w-4.5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path
                          d="M3.5 5h13M6 10h8M8.5 15h3"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                      {statusFilter !== 'all' ? (
                        <span
                          className="absolute top-2 right-2 h-2 w-2 rounded-full bg-gold-champagne"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>

                    {mobileFilterOpen ? (
                      <div className="zefa-admin-panel absolute right-0 z-30 mt-2 w-48 rounded-2xl p-1.5 shadow-2xl">
                        <p className="px-3 pt-1.5 pb-1 text-[10px] font-medium tracking-[0.18em] text-gold-antique uppercase">
                          {t.products.filterStatusLabel}
                        </p>
                        {[
                          { id: 'all', label: t.products.filterAll(products.length) },
                          { id: 'active', label: t.products.filterActive(activeProductsCount) },
                          {
                            id: 'hidden',
                            label: t.products.filterDraft(products.length - activeProductsCount),
                          },
                        ].map((option) => {
                          const isSelected = statusFilter === option.id
                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => {
                                setStatusFilter(option.id)
                                setMobileFilterOpen(false)
                              }}
                              className={`zefa-admin-nav-item flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium ${
                                isSelected ? 'zefa-admin-nav-item--active' : ''
                              }`}
                            >
                              <span>{option.label}</span>
                              {isSelected ? (
                                <svg
                                  className="h-3.5 w-3.5 text-gold-champagne"
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  aria-hidden="true"
                                >
                                  <path
                                    d="m3.5 8.5 3 3 6-6.5"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              ) : null}
                            </button>
                          )
                        })}
                      </div>
                    ) : null}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenCreateProduct}
                  className="zefa-btn-gold flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold"
                >
                  <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M8 3v10M3 8h10"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>{t.products.addProduct}</span>
                </button>
              </div>

              {/* Desktop Controls Layout (>= lg) */}
              <div className="hidden lg:block">
                <div className="zefa-admin-panel flex items-center justify-between gap-3.5 rounded-2xl p-5">
                  <div className="relative max-w-md flex-1">
                    <svg
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sand/65"
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                      <path
                        d="m13.5 13.5 3.5 3.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.products.searchDesktop}
                      className="zefa-admin-input w-full rounded-xl py-2.5 pr-4 pl-10 text-sm"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3">
                    <div className="zefa-admin-segmented inline-flex rounded-full p-1 text-xs">
                      {[
                        { id: 'all', label: t.products.filterAll(products.length) },
                        { id: 'active', label: t.products.filterActive(activeProductsCount) },
                        {
                          id: 'hidden',
                          label: t.products.filterDraft(products.length - activeProductsCount),
                        },
                      ].map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setStatusFilter(option.id)}
                          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                            statusFilter === option.id ? 'zefa-admin-segmented-active' : 'text-sand/80'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenCreateProduct}
                      className="zefa-btn-gold inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4.5 py-2.5 text-xs font-semibold"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M8 3v10M3 8h10"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span>{t.products.addProduct}</span>
                    </button>
                  </div>
                </div>

                {/* Drag & Drop Helper Hint (Desktop) */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11.5px] text-sand/75">
                  <p className="flex items-center gap-2">
                    <svg
                      className="h-3.5 w-3.5 shrink-0 text-gold-light"
                      viewBox="0 0 16 16"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <circle cx="5.5" cy="3.5" r="1.15" />
                      <circle cx="10.5" cy="3.5" r="1.15" />
                      <circle cx="5.5" cy="8" r="1.15" />
                      <circle cx="10.5" cy="8" r="1.15" />
                      <circle cx="5.5" cy="12.5" r="1.15" />
                      <circle cx="10.5" cy="12.5" r="1.15" />
                    </svg>
                    <span>
                      {isDragEnabled ? t.products.dragHintActive : t.products.dragHintDisabled}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Independently Scrollable Product Cards Area */}
            <div className="zefa-admin-scroll min-h-0 flex-1 overflow-y-auto pr-0.5 pb-8 lg:pr-1">
              {filteredProducts.length === 0 ? (
                <div className="zefa-admin-panel rounded-2xl px-6 py-14 text-center">
                  <p className="font-serif text-2xl text-gold-champagne">
                    {t.products.emptyTitle}
                  </p>
                  <p className="mt-2 text-xs text-sand/75">{t.products.emptyLead}</p>
                </div>
              ) : (
                <div className="space-y-3 lg:space-y-3.5">
                  {filteredProducts.map((product) => {
                    const isDragging = draggedId === product.id
                    const isDropTarget = dragOverId === product.id && draggedId !== product.id
                    return (
                      <article
                        key={product.id}
                        draggable={isDragEnabled}
                        onDragStart={(e) => handleDragStart(e, product.id)}
                        onDragOver={(e) => handleDragOver(e, product.id)}
                        onDrop={(e) => handleDrop(e, product.id)}
                        onDragEnd={handleDragEnd}
                        className={`zefa-admin-panel zefa-admin-draggable-row rounded-2xl p-3.5 lg:p-5 ${
                          isDragging ? 'zefa-admin-dragging' : ''
                        } ${isDropTarget ? 'zefa-admin-drop-target' : ''}`}
                      >
                        {/* Mobile Compact Card Layout (< lg) */}
                        <div className="flex items-start gap-3.5 lg:hidden">
                          <div
                            className={`zefa-admin-thumb flex h-22 w-22 shrink-0 items-center justify-center overflow-hidden rounded-xl ${
                              product.imageMode === 'cover' ? 'p-0' : 'p-1.5'
                            }`}
                          >
                            {product.image ? (
                              <img
                                src={resolveProductImage(product.image, { thumb: true })}
                                alt={product.name}
                                draggable={false}
                                className={
                                  product.imageMode === 'cover'
                                    ? 'h-full w-full object-cover'
                                    : 'max-h-full max-w-full object-contain'
                                }
                              />
                            ) : (
                              <span className="text-[10px] text-sand/60">{t.products.noImg}</span>
                            )}
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                                  product.active
                                    ? 'zefa-admin-status-active'
                                    : 'zefa-admin-status-hidden'
                                }`}
                              >
                                {product.active ? t.products.statusActive : t.products.statusDraft}
                              </span>

                              <button
                                type="button"
                                role="switch"
                                aria-checked={product.active}
                                aria-label={t.products.toggleVisibilityAria(product.shortName)}
                                onClick={() => handleToggleProductActive(product.id)}
                                className={`zefa-admin-switch shrink-0 ${
                                  product.active ? 'zefa-admin-switch--on' : ''
                                }`}
                              >
                                <span className="zefa-admin-switch-thumb" />
                              </button>
                            </div>

                            <h3 className="mt-1.5 font-serif text-[16.5px] leading-snug font-medium text-cream">
                              {product.name}
                            </h3>
                            <p className="mt-0.5 truncate text-[11.5px] text-sand/75">
                              {getProductSummary(product)}
                            </p>

                            <div className="mt-3 flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenEditProduct(product)}
                                className="zefa-admin-ghost-btn cursor-pointer rounded-xl px-4 py-1.5 text-xs font-medium"
                              >
                                {t.products.edit}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(product)}
                                className="zefa-admin-danger-btn cursor-pointer rounded-xl px-4 py-1.5 text-xs font-medium"
                              >
                                {t.products.delete}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Desktop Full Row Layout (>= lg) */}
                        <div className="hidden lg:flex lg:items-center lg:justify-between lg:gap-4">
                          <div className="flex min-w-0 items-center gap-4">
                            {/* Drag Handle */}
                            <div
                              className={`zefa-admin-drag-handle flex h-9 w-7 shrink-0 items-center justify-center rounded-lg ${
                                isDragEnabled ? 'cursor-grab active:cursor-grabbing' : 'opacity-30'
                              }`}
                              title={
                                isDragEnabled
                                  ? t.products.dragHandleActive
                                  : t.products.dragHandleDisabled
                              }
                              aria-hidden="true"
                            >
                              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="currentColor">
                                <circle cx="5.5" cy="3.5" r="1.2" />
                                <circle cx="10.5" cy="3.5" r="1.2" />
                                <circle cx="5.5" cy="8" r="1.2" />
                                <circle cx="10.5" cy="8" r="1.2" />
                                <circle cx="5.5" cy="12.5" r="1.2" />
                                <circle cx="10.5" cy="12.5" r="1.2" />
                              </svg>
                            </div>

                            {/* Thumbnail */}
                            <div className="zefa-admin-thumb flex h-22 w-22 shrink-0 items-center justify-center overflow-hidden rounded-xl p-1.5">
                              {product.image ? (
                                <img
                                  src={resolveProductImage(product.image, { thumb: true })}
                                  alt={product.name}
                                  draggable={false}
                                  className={
                                    product.imageMode === 'cover'
                                      ? 'h-full w-full rounded-lg object-cover'
                                      : 'max-h-full max-w-full object-contain'
                                  }
                                />
                              ) : (
                                <span className="text-[10px] text-sand/60">{t.products.noImg}</span>
                              )}
                            </div>

                            {/* Details */}
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10.5px] font-medium tracking-[0.16em] text-gold-light uppercase">
                                  {getProductCategory(product)}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                                    product.active
                                      ? 'zefa-admin-status-active'
                                      : 'zefa-admin-status-hidden'
                                  }`}
                                >
                                  {product.active ? t.products.statusActive : t.products.statusDraft}
                                </span>
                              </div>

                              <h3 className="mt-1 font-serif text-xl font-medium text-gold-champagne">
                                {product.name}
                              </h3>
                              <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-relaxed text-sand/80">
                                {getProductSummary(product)}
                              </p>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex shrink-0 items-center justify-end gap-2.5">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={product.active}
                              aria-label={t.products.toggleVisibilityAria(product.shortName)}
                              onClick={() => handleToggleProductActive(product.id)}
                              className={`zefa-admin-switch ${
                                product.active ? 'zefa-admin-switch--on' : ''
                              }`}
                            >
                              <span className="zefa-admin-switch-thumb" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenEditProduct(product)}
                              className="zefa-admin-ghost-btn cursor-pointer rounded-xl px-3.5 py-2 text-xs font-medium"
                            >
                              {t.products.edit}
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(product)}
                              className="zefa-admin-danger-btn cursor-pointer rounded-xl px-3.5 py-2 text-xs font-medium"
                            >
                              {t.products.delete}
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
              {/* ===================== TAB 5: ADMIN PROFILE ===================== */}
              {!isProductFormPage && activeTab === 'profile' ? (
                <AdminProfilePage
                  lang={lang}
                  session={session}
                  onSessionUpdate={onSessionUpdate}
                  onNotify={showToast}
                  onUnauthorized={onLogout}
                />
              ) : null}
            </div>
          </main>
        ) : (
          <main className="zefa-admin-scroll min-h-0 flex-1 overflow-y-auto">
            <div className="w-full px-5 py-6 sm:px-8 sm:py-8">
              {/* ===================== FULL-PAGE PRODUCT CREATE / EDIT ===================== */}
              {isProductFormPage ? (
                <AdminProductFormPage
                  key={editingProduct?.id || 'create-product'}
                  lang={lang}
                  product={editingProduct}
                  isSaving={isSavingProduct}
                  onCancel={handleCloseProductForm}
                  onSave={handleSaveProduct}
                  onNotify={showToast}
                />
              ) : null}

              {/* ===================== TAB 1: OVERVIEW ===================== */}
              {!isProductFormPage && activeTab === 'overview' ? (
                <div className="space-y-8">
                  {/* KPI Metrics Strip */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="zefa-admin-panel rounded-2xl p-5">
                      <p className="text-[10.5px] font-medium tracking-[0.18em] text-gold-antique uppercase">
                        {t.overview.totalProducts}
                      </p>
                      <div className="mt-3 flex items-baseline justify-between">
                        <span className="font-serif text-4xl font-medium text-gold-champagne">
                          {products.length}
                        </span>
                        <span className="text-xs text-sand/75">
                          {t.overview.registeredCommodities}
                        </span>
                      </div>
                    </div>

                    <div className="zefa-admin-panel rounded-2xl p-5">
                      <p className="text-[10.5px] font-medium tracking-[0.18em] text-gold-antique uppercase">
                        {t.overview.publicVisible}
                      </p>
                      <div className="mt-3 flex items-baseline justify-between">
                        <span className="font-serif text-4xl font-medium text-gold-champagne">
                          {activeProductsCount}
                        </span>
                        <span className="text-xs text-sand/75">
                          {t.overview.hiddenCount(products.length - activeProductsCount)}
                        </span>
                      </div>
                    </div>

                    <div className="zefa-admin-panel rounded-2xl p-5">
                      <p className="text-[10.5px] font-medium tracking-[0.18em] text-gold-antique uppercase">
                        {t.overview.inquiriesTitle}
                      </p>
                      <div className="mt-3 flex items-baseline justify-between">
                        <span className="font-serif text-4xl font-medium text-gold-champagne">
                          {inquiries.length}
                        </span>
                        <span className="text-xs text-gold-light">
                          {t.overview.pendingFollowUp(unreadInquiriesCount)}
                        </span>
                      </div>
                    </div>

                    <div className="zefa-admin-panel rounded-2xl p-5">
                      <p className="text-[10.5px] font-medium tracking-[0.18em] text-gold-antique uppercase">
                        {t.overview.primaryContact}
                      </p>
                      <div className="mt-3">
                        <p className="truncate text-sm font-medium text-cream">
                          {settings.whatsapp || settings.phone}
                        </p>
                        <p className="mt-1 truncate text-xs text-sand/75">
                          {settings.email || t.overview.emailHiddenShort}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Split Overview Panels */}
                  <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                    {/* Product Snapshot */}
                    <section className="zefa-admin-panel rounded-2xl p-6 xl:col-span-7">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <h2 className="font-serif text-2xl font-medium text-gold-champagne">
                            {t.overview.activeCatalogTitle}
                          </h2>
                          <p className="mt-1 text-xs text-sand/75">
                            {t.overview.activeCatalogLead}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectTab('products')}
                          className="cursor-pointer text-xs font-medium text-gold-light hover:text-gold-champagne"
                        >
                          {t.overview.manageAll} &rarr;
                        </button>
                      </div>

                      <div className="mt-5 divide-y divide-gold-primary/12">
                        {products.slice(0, 5).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-4 py-3.5"
                          >
                            <div className="flex min-w-0 items-center gap-3.5">
                              <div className="zefa-admin-thumb flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl p-1">
                                {item.image ? (
                                  <img
                                    src={resolveProductImage(item.image, { thumb: true })}
                                    alt={item.shortName}
                                    className={
                                      item.imageMode === 'cover'
                                        ? 'h-full w-full rounded-lg object-cover'
                                        : 'max-h-full max-w-full object-contain'
                                    }
                                  />
                                ) : null}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-cream">
                                  {item.shortName}
                                </p>
                                <p className="truncate text-xs text-sand/70">
                                  {getProductCategory(item)}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                                  item.active
                                    ? 'zefa-admin-status-active'
                                    : 'zefa-admin-status-hidden'
                                }`}
                              >
                                {item.active ? t.products.statusActive : t.products.statusDraft}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleOpenEditProduct(item)}
                                className="zefa-admin-ghost-btn cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium"
                              >
                                {t.products.edit}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Right Column: Recent Inquiries & Quick Contact Card */}
                    <div className="space-y-6 xl:col-span-5">
                      <section className="zefa-admin-panel rounded-2xl p-6">
                        <div className="flex items-center justify-between gap-3">
                          <h2 className="font-serif text-2xl font-medium text-gold-champagne">
                            {t.overview.latestInquiries}
                          </h2>
                          <button
                            type="button"
                            onClick={() => handleSelectTab('inquiries')}
                            className="cursor-pointer text-xs font-medium text-gold-light hover:text-gold-champagne"
                          >
                            {t.overview.viewAll} &rarr;
                          </button>
                        </div>

                        <div className="mt-4 space-y-3">
                          {inquiries.slice(0, 3).map((inq) => (
                            <button
                              key={inq.id}
                              type="button"
                              onClick={() => {
                                setSelectedInquiryId(inq.id)
                                handleSelectTab('inquiries')
                              }}
                              className="zefa-admin-subpanel block w-full cursor-pointer rounded-xl p-3.5 text-left transition-colors hover:border-gold-primary/40"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="truncate text-xs font-semibold text-cream">
                                  {inq.company}
                                </p>
                                <span
                                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                    inq.status === 'new'
                                      ? 'zefa-admin-status-active'
                                      : 'zefa-admin-status-hidden'
                                  }`}
                                >
                                  {inq.status === 'new'
                                    ? t.inquiries.statusNew
                                    : t.inquiries.statusReplied}
                                </span>
                              </div>
                              <p className="mt-1 truncate text-[11.5px] text-gold-light">
                                {inq.commodity}
                              </p>
                              <p className="mt-1 text-[11px] text-sand/70">
                                {inq.name} &bull; {inq.date}
                              </p>
                            </button>
                          ))}
                        </div>
                      </section>

                      <section className="zefa-admin-panel rounded-2xl p-6">
                        <div className="flex items-center justify-between gap-3">
                          <h2 className="font-serif text-xl font-medium text-gold-champagne">
                            {t.overview.activeContactTitle}
                          </h2>
                          <button
                            type="button"
                            onClick={() => handleSelectTab('contact')}
                            className="cursor-pointer text-xs font-medium text-gold-light hover:text-gold-champagne"
                          >
                            {t.overview.editLink} &rarr;
                          </button>
                        </div>
                        <dl className="mt-4 space-y-2.5 text-xs">
                          <div className="flex justify-between gap-4 border-b border-gold-primary/10 pb-2.5">
                            <dt className="text-sand/70">{t.overview.phoneLabel}</dt>
                            <dd className="font-medium text-cream">
                              {settings.whatsapp || settings.phone}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4 border-b border-gold-primary/10 pb-2.5">
                            <dt className="text-sand/70">{t.overview.publicEmailLabel}</dt>
                            <dd className="font-medium text-cream">
                              {settings.email || t.overview.notShown}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt className="text-sand/70">{t.overview.locationLabel}</dt>
                            <dd className="text-right font-medium text-cream">
                              {lang === 'id' ? settings.addressId : settings.addressEn}
                            </dd>
                          </div>
                        </dl>
                      </section>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* ===================== TAB 3: CONTACT & SETTINGS ===================== */}
              {!isProductFormPage && activeTab === 'contact' ? (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <form
                    onSubmit={handleSaveSettings}
                    className="zefa-admin-panel space-y-6 rounded-2xl p-6 sm:p-7 xl:col-span-7"
                  >
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-gold-champagne">
                        {t.contact.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-sand/80">{t.contact.lead}</p>
                    </div>

                    <div>
                      <label
                        htmlFor="set-whatsapp"
                        className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
                      >
                        {t.contact.whatsappLabel}
                      </label>
                      <input
                        id="set-whatsapp"
                        type="tel"
                        value={settings.whatsapp || settings.phone || ''}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            whatsapp: e.target.value,
                            phone: e.target.value,
                          }))
                        }
                        placeholder="+62895637479952"
                        className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="set-email"
                        className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
                      >
                        {t.contact.emailLabel}
                      </label>
                      <input
                        id="set-email"
                        type="email"
                        value={settings.email}
                        onChange={(e) =>
                          setSettings((prev) => ({ ...prev, email: e.target.value }))
                        }
                        placeholder={t.contact.emailPlaceholder}
                        className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                      />
                      <p className="mt-1.5 text-[11px] text-sand/70">{t.contact.emailHint}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="set-address-id"
                          className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
                        >
                          {t.contact.addressIdLabel}
                        </label>
                        <input
                          id="set-address-id"
                          type="text"
                          value={settings.addressId}
                          onChange={(e) =>
                            setSettings((prev) => ({ ...prev, addressId: e.target.value }))
                          }
                          className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="set-address-en"
                          className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
                        >
                          {t.contact.addressEnLabel}
                        </label>
                        <input
                          id="set-address-en"
                          type="text"
                          value={settings.addressEn}
                          onChange={(e) =>
                            setSettings((prev) => ({ ...prev, addressEn: e.target.value }))
                          }
                          className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="set-hours"
                        className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
                      >
                        {t.contact.hoursLabel}
                      </label>
                      <input
                        id="set-hours"
                        type="text"
                        value={settings.businessHours}
                        onChange={(e) =>
                          setSettings((prev) => ({ ...prev, businessHours: e.target.value }))
                        }
                        className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm"
                      />
                    </div>

                    <div className="flex justify-end border-t border-gold-primary/14 pt-5">
                      <button
                        type="submit"
                        disabled={isSavingSettings}
                        className="zefa-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-xs font-semibold tracking-[0.04em] disabled:opacity-75"
                      >
                        {isSavingSettings ? (
                          <span className="zefa-btn-spinner" aria-hidden="true" />
                        ) : null}
                        <span>{t.contact.saveButton}</span>
                      </button>
                    </div>
                  </form>

                  {/* Live Contact Preview */}
                  <aside className="zefa-admin-panel flex flex-col justify-between rounded-2xl p-6 sm:p-7 xl:col-span-5">
                    <div>
                      <p className="text-[10.5px] font-medium tracking-[0.22em] text-gold-light uppercase">
                        {t.contact.previewEyebrow}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl font-normal text-gold-champagne">
                        {t.contact.previewTitle}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-sand/80">
                        {t.contact.previewLead}
                      </p>

                      <dl className="mt-8 border-t border-gold-primary/18">
                        <div className="border-b border-gold-primary/14 py-4">
                          <dt className="text-[10px] tracking-[0.2em] text-gold-antique uppercase">
                            {t.contact.officeLocation}
                          </dt>
                          <dd className="mt-1 text-sm text-cream">{settings.addressEn || '-'}</dd>
                          <dd className="mt-0.5 text-xs text-sand/70">
                            {settings.addressId || '-'}
                          </dd>
                        </div>

                        <div className="border-b border-gold-primary/14 py-4">
                          <dt className="text-[10px] tracking-[0.2em] text-gold-antique uppercase">
                            {t.contact.directPhone}
                          </dt>
                          <dd className="mt-1 text-sm text-cream">
                            {settings.whatsapp || settings.phone || '-'}
                          </dd>
                        </div>

                        {settings.email ? (
                          <div className="border-b border-gold-primary/14 py-4">
                            <dt className="text-[10px] tracking-[0.2em] text-gold-antique uppercase">
                              {t.contact.officialEmail}
                            </dt>
                            <dd className="mt-1 text-sm text-cream">{settings.email}</dd>
                          </div>
                        ) : (
                          <div className="border-b border-gold-primary/14 py-4">
                            <dt className="text-[10px] tracking-[0.2em] text-gold-antique uppercase">
                              {t.contact.officialEmail}
                            </dt>
                            <dd className="mt-1 text-xs italic text-sand/65">
                              {t.contact.emailHiddenPreview}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    <div className="zefa-admin-subpanel mt-6 rounded-xl p-4 text-[11.5px] leading-relaxed text-sand/80">
                      {t.contact.corporateNotePrefix}
                      <strong className="text-cream">PT ZEFA KOMODITI NUSANTARA</strong>
                      {t.contact.corporateNoteSuffix}
                    </div>
                  </aside>
                </div>
              ) : null}

              {/* ===================== TAB 4: INQUIRIES ===================== */}
              {!isProductFormPage && activeTab === 'inquiries' ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Left List */}
                  <div className="zefa-admin-panel rounded-2xl p-5 lg:col-span-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                      <h2 className="font-serif text-xl font-medium text-gold-champagne">
                        {t.inquiries.listTitle(filteredInquiries.length)}
                      </h2>
                      <div className="zefa-admin-segmented inline-flex rounded-full p-1 text-[11px]">
                        {[
                          { id: 'all', label: t.inquiries.filterAll },
                          { id: 'new', label: t.inquiries.filterNew },
                          { id: 'replied', label: t.inquiries.filterReplied },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setInquiryFilter(opt.id)}
                            className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                              inquiryFilter === opt.id
                                ? 'zefa-admin-segmented-active'
                                : 'text-sand/80'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {filteredInquiries.map((item) => {
                        const isSelected = selectedInquiry?.id === item.id
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedInquiryId(item.id)}
                            className={`zefa-admin-subpanel block w-full cursor-pointer rounded-xl p-4 text-left transition-colors ${
                              isSelected ? 'zefa-admin-subpanel--selected' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-sm font-medium text-cream">
                                {item.company}
                              </span>
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                  item.status === 'new'
                                    ? 'zefa-admin-status-active'
                                    : 'zefa-admin-status-hidden'
                                }`}
                              >
                                {item.status === 'new'
                                  ? t.inquiries.statusNew
                                  : t.inquiries.statusReplied}
                              </span>
                            </div>
                            <p className="mt-1 truncate text-xs text-gold-light">
                              {item.commodity}
                            </p>
                            <p className="mt-1.5 text-[11px] text-sand/70">
                              {item.name} &bull; {item.date}
                            </p>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Right Detail Panel */}
                  <div className="zefa-admin-panel rounded-2xl p-6 sm:p-7 lg:col-span-7">
                    {selectedInquiry ? (
                      <div className="space-y-6">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gold-primary/14 pb-5">
                          <div>
                            <p className="text-[10.5px] font-medium tracking-[0.2em] text-gold-antique uppercase">
                              {selectedInquiry.date}
                            </p>
                            <h3 className="mt-1 font-serif text-3xl font-medium text-gold-champagne">
                              {selectedInquiry.company}
                            </h3>
                            <p className="mt-1 text-xs text-sand/85">
                              {selectedInquiry.name} &bull; {selectedInquiry.email}
                              {selectedInquiry.whatsapp ? ` • ${selectedInquiry.whatsapp}` : ''}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleInquiryStatus(selectedInquiry.id)}
                            className="zefa-admin-ghost-btn cursor-pointer rounded-xl px-4 py-2 text-xs font-medium"
                          >
                            {selectedInquiry.status === 'new'
                              ? t.inquiries.markReplied
                              : t.inquiries.markUnread}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="zefa-admin-subpanel rounded-xl p-4">
                            <p className="text-[10px] tracking-[0.18em] text-gold-antique uppercase">
                              {t.inquiries.commodityLabel}
                            </p>
                            <p className="mt-1.5 text-sm font-medium text-cream">
                              {selectedInquiry.commodity}
                            </p>
                          </div>
                          <div className="zefa-admin-subpanel rounded-xl p-4">
                            <p className="text-[10px] tracking-[0.18em] text-gold-antique uppercase">
                              {t.inquiries.volumeLabel}
                            </p>
                            <p className="mt-1.5 text-sm font-medium text-cream">
                              {selectedInquiry.volume || '-'}
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="text-[10.5px] tracking-[0.18em] text-gold-antique uppercase">
                            {t.inquiries.notesLabel}
                          </p>
                          <div className="zefa-admin-subpanel mt-2 rounded-xl p-4 text-sm leading-relaxed text-cream/90">
                            {selectedInquiry.message}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          {selectedInquiry.whatsapp ? (
                            <a
                              href={buildInquiryReplyWhatsappUrl({
                                whatsappNumber: selectedInquiry.whatsapp,
                                senderName: selectedInquiry.name,
                                company: selectedInquiry.company,
                                commodity: selectedInquiry.commodity,
                                lang,
                              })}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="zefa-btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
                            >
                              <svg
                                className="h-3.5 w-3.5 shrink-0"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                aria-hidden="true"
                              >
                                <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.29-1.65a11.88 11.88 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42Zm-8.46 18.32h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.85 9.85 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.87-9.9 9.87Zm5.43-7.41c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                              </svg>
                              <span>{t.inquiries.replyWhatsapp}</span>
                            </a>
                          ) : (
                            <span className="text-xs italic text-sand/65">
                              {t.inquiries.noWhatsapp}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="py-12 text-center text-sm text-sand/75">
                        {t.inquiries.emptySelect}
                      </p>
                    )}
                  </div>
                </div>
              ) : null}
              {/* ===================== TAB 5: ADMIN PROFILE ===================== */}
              {!isProductFormPage && activeTab === 'profile' ? (
                <AdminProfilePage
                  lang={lang}
                  session={session}
                  onSessionUpdate={onSessionUpdate}
                  onNotify={showToast}
                  onUnauthorized={onLogout}
                />
              ) : null}
            </div>
          </main>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget ? (
        <div
          className="zefa-admin-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="zefa-admin-panel w-full max-w-md rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[10px] font-medium tracking-[0.2em] text-gold-antique uppercase">
              {t.deleteModal.eyebrow}
            </p>
            <h3 className="mt-1.5 font-serif text-2xl font-medium text-gold-champagne">
              {t.deleteModal.title(deleteTarget.shortName)}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-sand/85">{t.deleteModal.body}</p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="zefa-admin-ghost-btn cursor-pointer rounded-xl px-4 py-2 text-xs font-medium"
              >
                {t.deleteModal.cancel}
              </button>
              <button
                type="button"
                disabled={isDeletingProduct}
                onClick={handleConfirmDelete}
                className="zefa-admin-danger-solid cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-70"
              >
                {t.deleteModal.confirm}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Top-Center Animated Toast Notification */}
      {toast ? (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`zefa-admin-toast zefa-admin-toast--${toast.type || 'success'} fixed top-5 left-1/2 z-[95] flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-2xl px-4 py-3 text-xs font-medium shadow-2xl sm:max-w-md sm:px-5`}
        >
          <span
            className={`zefa-toast-icon-badge zefa-toast-icon-badge--${toast.type || 'success'} inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full`}
            aria-hidden="true"
          >
            {toast.type === 'error' ? (
              <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                <path
                  className="zefa-toast-icon-path"
                  d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
            ) : toast.type === 'warning' || toast.type === 'info' ? (
              <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                <path
                  className="zefa-toast-icon-path"
                  d="M8 4.2v4.3M8 11.4v.4"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                <path
                  className="zefa-toast-icon-path"
                  d="m3.5 8.4 3 3 6-6.4"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>

          <span className="leading-snug">{toast.message}</span>

          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Close notification"
            className="ml-1 inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-65 transition-opacity hover:opacity-100"
          >
            <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default AdminDashboardPage
