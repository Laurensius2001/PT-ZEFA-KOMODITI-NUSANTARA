import { useCallback, useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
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

gsap.registerPlugin(ScrollTrigger)
gsap.config({ force3D: true })

function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem('zefa-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Fallback to dark mode if storage is unavailable
  }
  return 'dark'
}

function App() {
  const [lang, setLang] = useState('en')
  const [theme, setTheme] = useState(getInitialTheme)
  const [focusedCatalogProduct, setFocusedCatalogProduct] = useState('pke')
  const [selectedQuoteCommodity, setSelectedQuoteCommodity] = useState(
    'Palm Kernel Expeller / Palm Kernel Meal (PKM)',
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      window.localStorage.setItem('zefa-theme', theme)
    } catch {
      // Ignore storage write errors
    }
  }, [theme])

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

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  return (
    <div className="zefa-app-shell min-h-screen w-full bg-obsidian text-cream">
      <Preloader />
      <Navbar
        lang={lang}
        onToggleLang={handleToggleLang}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
      <main>
        <HeroSection lang={lang} theme={theme} />
        <ProductsSection
          lang={lang}
          onInspectProduct={setFocusedCatalogProduct}
        />
        <WhyChooseSection lang={lang} />
        <ProductCatalogSection
          lang={lang}
          activeProductId={focusedCatalogProduct}
          onActiveProductChange={setFocusedCatalogProduct}
          onSelectForQuote={setSelectedQuoteCommodity}
        />
        <AboutSection lang={lang} />
        <SustainabilitySection lang={lang} />
        <ExportSection lang={lang} theme={theme} />
        <ContactSection
          lang={lang}
          selectedCommodity={selectedQuoteCommodity}
          onCommodityChange={setSelectedQuoteCommodity}
        />
      </main>
      <Footer lang={lang} />
    </div>
  )
}

export default App
