import { Suspense, lazy, memo, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import heroBg from '../assets/element/hero-bg.webp'
import heroBgSm from '../assets/element/hero-bg-sm.webp'
import heroGlobeWave from '../assets/element/hero-globe-wave.webp'
import heroGlobeWaveSm from '../assets/element/hero-globe-wave-sm.webp'
import heroCommodities from '../assets/element/hero-commodities.webp'
import heroCommoditiesSm from '../assets/element/hero-commodities-sm.webp'
import produkCharcoal from '../assets/produk/produk-3-sm.webp'

const HeroCanvas = lazy(() => import('./HeroCanvas'))

gsap.registerPlugin(ScrollTrigger)

const HERO_COPY = {
  en: {
    eyebrow: 'PT ZEFA KOMODITI NUSANTARA',
    titleLine1: 'Excellence in',
    titleLine2Bright: 'Sustainable',
    titleLine2Muted: 'Commodities',
    subtitle: 'Main Business: Production • Sales • Export',
    primaryCta: 'Explore Products',
    secondaryCta: 'Contact Us',
    scrollLabel: 'Scroll to explore',
  },
  id: {
    eyebrow: 'PT ZEFA KOMODITI NUSANTARA',
    titleLine1: 'Keunggulan dalam',
    titleLine2Bright: 'Komoditas',
    titleLine2Muted: 'Berkelanjutan',
    subtitle: 'Bisnis Utama: Produksi • Penjualan • Ekspor',
    primaryCta: 'Jelajahi Produk',
    secondaryCta: 'Hubungi Kami',
    scrollLabel: 'Gulir untuk menjelajah',
  },
}

function HeroSection({ lang = 'en', theme = 'dark' }) {
  const sectionRef = useRef(null)
  const globeRef = useRef(null)
  const commoditiesRef = useRef(null)
  const charcoalRef = useRef(null)
  const contentRef = useRef(null)
  const [mountCanvas, setMountCanvas] = useState(false)

  const copy = HERO_COPY[lang] || HERO_COPY.en

  // Defer Three.js particle overlay until after initial LCP paint
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setMountCanvas(true), {
        timeout: 450,
      })
      return () => window.cancelIdleCallback(id)
    }

    const timer = window.setTimeout(() => setMountCanvas(true), 250)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reducedMotion) return

      const introItems = contentRef.current?.querySelectorAll('[data-hero-reveal]')

      // Keep opacity immediately visible for optimal LCP; animate subtle GPU transform only
      if (introItems && introItems.length > 0) {
        gsap.from(introItems, {
          y: 18,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        })
      }

      if (globeRef.current) {
        gsap.from(globeRef.current, {
          scale: 1.03,
          duration: 1.05,
          ease: 'power2.out',
          clearProps: 'transform',
        })
      }

      if (commoditiesRef.current) {
        gsap.from(commoditiesRef.current, {
          y: 14,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
        })
      }

      // Run scrub scroll parallax on desktop only for maximum mobile scroll fluidity
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        if (globeRef.current) {
          gsap.to(globeRef.current, {
            y: 44,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })
        }

        if (commoditiesRef.current) {
          gsap.to(commoditiesRef.current, {
            y: -26,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          })
        }
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="home"
      ref={sectionRef}
      className="zefa-hero relative flex min-h-[475px] w-full items-start overflow-hidden pt-[102px] pb-42 sm:min-h-[465px] sm:items-center sm:pt-[84px] sm:pb-8 lg:min-h-[485px] xl:min-h-[525px]"
    >
      {/* Layer 0: Dark obsidian atmospheric gold stardust background */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src={heroBg}
          srcSet={`${heroBgSm} 960w, ${heroBg} 1920w`}
          sizes="100vw"
          width="1920"
          height="1278"
          decoding="async"
          alt=""
          className="zefa-hero-bg-img h-full w-full object-cover object-center opacity-85"
          aria-hidden="true"
        />
        <div className="zefa-hero-bg-vignette absolute inset-0" />
      </div>

      {/* Layer 1: Deferred Three.js 3D Golden Dust Particles */}
      {mountCanvas && (
        <Suspense fallback={null}>
          <HeroCanvas theme={theme} />
        </Suspense>
      )}

      {/* Layer 2 & 3: Synchronized 2496x1662 Visual Artboard (Globe/Waves + Coffee/Agarwood) */}
      <div className="zefa-hero-stage z-20" aria-hidden="true">
        {/* Warm Satin Bronze Tabletop Sheen Under Coffee & Agarwood (Mobile Only) */}
        <div className="zefa-hero-mobile-table-sheen absolute inset-x-0 bottom-0 h-40 md:hidden" />

        {/* Sweeping Golden Silk Wave & Dust Under Coffee Beans (Mobile Only) */}
        <div className="zefa-hero-mobile-wave-wrap md:hidden">
          <img
            src={heroGlobeWaveSm}
            width="1024"
            height="682"
            decoding="async"
            alt=""
            className="zefa-hero-mobile-wave-img select-none"
          />
        </div>

        <div className="zefa-hero-artboard">
          {/* Golden Globe & Sweeping Silk Waves (Primary LCP Visual) */}
          <img
            ref={globeRef}
            src={heroGlobeWave}
            srcSet={`${heroGlobeWaveSm} 1024w, ${heroGlobeWave} 1600w`}
            sizes="(max-width: 767px) 960px, 100vw"
            width="1600"
            height="1065"
            fetchPriority="high"
            decoding="sync"
            alt=""
            className="zefa-hero-globe-glow absolute inset-0 h-full w-full object-contain select-none"
          />

          {/* Soft Glossy Surface Reflection Below Commodities (Mobile Only) */}
          <img
            src={heroCommoditiesSm}
            width="1024"
            height="682"
            decoding="async"
            alt=""
            className="zefa-hero-commodities-reflection absolute inset-0 h-full w-full object-contain select-none md:hidden"
          />

          {/* Foreground Spilling Coffee Sack & Agarwood */}
          <img
            ref={commoditiesRef}
            src={heroCommodities}
            srcSet={`${heroCommoditiesSm} 1024w, ${heroCommodities} 1920w`}
            sizes="(max-width: 767px) 960px, 100vw"
            width="1920"
            height="1278"
            fetchPriority="high"
            decoding="sync"
            alt=""
            className="zefa-hero-commodities absolute inset-0 h-full w-full object-contain select-none"
          />

          {/* Subtle Far-Right Charcoal Accent matching mockup cluster */}
          <img
            ref={charcoalRef}
            src={produkCharcoal}
            width="480"
            height="480"
            decoding="async"
            alt=""
            className="zefa-hero-charcoal-accent absolute top-[24.5%] right-[-2%] hidden w-[18%] object-contain select-none md:block"
          />
        </div>
      </div>

      {/* Subtle left contrast shield on smaller screens */}
      <div
        className="zefa-hero-left-shield pointer-events-none absolute inset-y-0 left-0 z-20 w-[72%] bg-gradient-to-r from-obsidian/80 via-obsidian/35 to-transparent lg:w-[56%] lg:from-obsidian/72 lg:via-obsidian/28"
        aria-hidden="true"
      />

      {/* Foreground Copy Column — aligned straight with OUR PRODUCTS */}
      <div
        ref={contentRef}
        className="relative z-30 mx-auto w-full max-w-[1680px] px-4 pt-3 pb-2 sm:px-8 lg:px-10 lg:pt-3 lg:pb-3"
      >
        <div className="max-w-[66%] sm:max-w-full lg:max-w-[740px]">
          {/* Eyebrow */}
          <div
            data-hero-reveal
            className="mb-2 inline-flex items-center gap-2.5 sm:mb-2.5 sm:gap-3.5"
          >
            <span className="text-[9px] font-medium tracking-[0.2em] text-gold-light/90 uppercase sm:text-[11.5px] sm:tracking-[0.26em]">
              {copy.eyebrow}
            </span>
            <span className="zefa-eyebrow-line w-8 sm:w-16" aria-hidden="true" />
          </div>

          {/* Serif Hero Heading — 3 compact lines on mobile beside globe, strictly 2 lines on tablet/desktop */}
          <h1
            data-hero-reveal
            className="zefa-hero-headline font-serif font-medium"
          >
            <span className="zefa-hero-title-bright block">{copy.titleLine1}</span>
            <span className="block sm:whitespace-nowrap">
              <span className="zefa-hero-title-bright block sm:inline">{copy.titleLine2Bright} </span>
              <span className="zefa-hero-title-muted block sm:inline">{copy.titleLine2Muted}</span>
            </span>
          </h1>

          {/* Subtitle */}
          <p
            data-hero-reveal
            className="mt-2 text-[10.5px] font-light tracking-[0.03em] text-cream/85 sm:mt-2.5 sm:text-[15.5px] sm:tracking-[0.04em] lg:text-[16.5px]"
          >
            {copy.subtitle}
          </p>

          {/* CTA Buttons */}
          <div
            data-hero-reveal
            className="mt-3.5 flex flex-nowrap items-center gap-2 sm:mt-5 sm:flex-wrap sm:gap-3.5"
          >
            <a
              href="#products"
              className="zefa-btn-gold inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold tracking-[0.02em] sm:gap-2.5 sm:rounded-xl sm:px-6 sm:py-2.5 sm:text-[13.5px]"
            >
              <span>{copy.primaryCta}</span>
              <svg
                className="h-3 w-3 sm:h-4 sm:w-4"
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

            <a
              href="#contact"
              className="zefa-btn-outline inline-flex shrink-0 items-center justify-center rounded-full px-3.5 py-1.5 text-[10.5px] font-medium tracking-[0.02em] sm:rounded-xl sm:px-6 sm:py-2.5 sm:text-[13.5px]"
            >
              {copy.secondaryCta}
            </a>
          </div>

          {/* Scroll Indicator (Desktop/Tablet only) */}
          <a
            href="#products"
            data-hero-reveal
            className="mt-5 hidden items-center gap-2.5 text-[11.5px] tracking-[0.08em] text-sand/75 transition-colors hover:text-gold-champagne sm:inline-flex"
          >
            <span className="zefa-scroll-mouse" aria-hidden="true">
              <span className="zefa-scroll-dot" />
            </span>
            <span>{copy.scrollLabel}</span>
          </a>
        </div>
      </div>

      {/* Bottom smooth shadow & warm reflection seam transition */}
      <div
        className="zefa-hero-bottom-shadow pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 sm:h-14"
        aria-hidden="true"
      />
    </section>
  )
}

export default memo(HeroSection)
