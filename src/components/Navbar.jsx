import { memo, useEffect, useState } from 'react'
import logoImg from '../assets/logo.png'

const NAV_COPY = {
  en: {
    links: [
      { id: 'home', label: 'Home', href: '#home' },
      { id: 'products', label: 'Products', href: '#products' },
      { id: 'about', label: 'About Us', href: '#about' },
      { id: 'sustainability', label: 'Sustainability', href: '#sustainability' },
      { id: 'export', label: 'Export', href: '#export' },
      { id: 'contact', label: 'Contact', href: '#contact' },
    ],
    cta: 'Get Quote',
  },
  id: {
    links: [
      { id: 'home', label: 'Beranda', href: '#home' },
      { id: 'products', label: 'Produk', href: '#products' },
      { id: 'about', label: 'Tentang Kami', href: '#about' },
      { id: 'sustainability', label: 'Keberlanjutan', href: '#sustainability' },
      { id: 'export', label: 'Ekspor', href: '#export' },
      { id: 'contact', label: 'Kontak', href: '#contact' },
    ],
    cta: 'Minta Penawaran',
  },
}

const SECTION_IDS = ['home', 'products', 'about', 'sustainability', 'export', 'contact']

function ThemeIcon({ theme }) {
  if (theme === 'light') {
    return (
      <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.7 6.7 0 0 0 9.8 9.8Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function Navbar({ lang = 'en', onToggleLang, theme = 'dark', onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false)
  const [activeId, setActiveId] = useState('home')
  const [mobileOpen, setMobileOpen] = useState(false)

  const copy = NAV_COPY[lang] || NAV_COPY.en

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 28)

      const scrollOffset = window.scrollY + 180
      let current = 'home'
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= scrollOffset) {
          current = id
        }
      }
      setActiveId(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleNavClick = (id) => {
    setActiveId(id)
    setMobileOpen(false)
  }

  return (
    <header
      className={`zefa-navbar fixed inset-x-0 top-0 z-50 ${
        scrolled ? 'zefa-navbar--scrolled' : ''
      }`}
    >
      <div className="relative mx-auto flex h-[58px] w-full max-w-[1920px] items-center justify-between px-4 sm:px-8 lg:h-[68px] lg:px-12 xl:px-16">
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={() => handleNavClick('home')}
          className="flex shrink-0 items-center gap-3 focus:outline-none"
          aria-label="PT ZEFA KOMODITI NUSANTARA"
        >
          <img
            src={logoImg}
            alt="PT ZEFA KOMODITI NUSANTARA"
            width="440"
            height="325"
            fetchPriority="high"
            decoding="sync"
            className="zefa-logo-glow h-8 w-auto object-contain sm:h-10 lg:h-12"
          />
        </a>

        {/* Desktop Navigation — mathematically centered */}
        <nav
          className="hidden items-center gap-7 lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2 xl:gap-10"
          aria-label="Primary"
        >
          {copy.links.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => handleNavClick(item.id)}
              className={`zefa-nav-link text-[13.5px] font-normal tracking-[0.03em] ${
                activeId === item.id ? 'zefa-nav-link--active' : ''
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={onToggleTheme}
            className="zefa-btn-outline inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          >
            <ThemeIcon theme={theme} />
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="zefa-btn-outline cursor-pointer rounded-full px-4 py-2 text-xs font-medium tracking-[0.08em]"
            aria-label="Switch language"
          >
            <span className={lang === 'en' ? 'text-gold-champagne' : 'text-sand/65'}>
              EN
            </span>
            <span className="mx-1.5 text-gold-muted">/</span>
            <span className={lang === 'id' ? 'text-gold-champagne' : 'text-sand/65'}>
              ID
            </span>
          </button>

          <a
            href="#contact"
            onClick={() => handleNavClick('contact')}
            className="zefa-btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.04em]"
          >
            <span>{copy.cta}</span>
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.5 8h9m0 0L9 4.5M12.5 8L9 11.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>

        {/* Mobile Inline Controls (Theme + EN/ID + Hamburger on far right) */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            className="zefa-btn-outline inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          >
            <ThemeIcon theme={theme} />
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="zefa-btn-outline cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-medium tracking-[0.06em]"
            aria-label="Switch language"
          >
            <span className={lang === 'en' ? 'text-gold-champagne' : 'text-sand/65'}>
              EN
            </span>
            <span className="mx-1 text-gold-muted">/</span>
            <span className={lang === 'id' ? 'text-gold-champagne' : 'text-sand/65'}>
              ID
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-gold-light transition-colors hover:text-gold-champagne"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="zefa-mobile-drawer border-t border-gold-primary/20 bg-obsidian/95 px-6 py-5 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col gap-4" aria-label="Mobile navigation">
            {copy.links.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleNavClick(item.id)}
                className={`text-sm tracking-[0.03em] ${
                  activeId === item.id ? 'text-gold-champagne' : 'text-cream/80'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-5 flex items-center gap-3 border-t border-gold-primary/15 pt-4">
            <button
              type="button"
              onClick={onToggleLang}
              className="zefa-btn-outline cursor-pointer rounded-full px-4 py-2 text-xs font-medium tracking-[0.08em]"
            >
              EN / ID
            </button>
            <a
              href="#contact"
              onClick={() => handleNavClick('contact')}
              className="zefa-btn-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              <span>{copy.cta}</span>
              <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

export default memo(Navbar)
