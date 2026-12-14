import { Suspense, lazy, memo, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const ExportGlobeCanvas = lazy(() => import('./ExportGlobeCanvas'))

gsap.registerPlugin(ScrollTrigger)

const EXPORT_COPY = {
  en: {
    kicker: 'INTERNATIONAL EXPORT',
    heading: 'Structured for global trade and international logistics.',
    intro:
      'From origin consolidation in Indonesia to international vessel departure, PT ZEFA KOMODITI NUSANTARA coordinates documentation, packing integrity, and transparent USD settlement for cross-border buyers.',
    cta: 'Discuss Export Terms',
    telemetry: [
      { label: 'Origin Hub', value: 'Indonesia Archipelago' },
      { label: 'Trade Currency', value: 'USD International Settlement' },
      { label: 'Logistics Mode', value: 'Sea Freight & Export Container' },
    ],
    stages: [
      {
        step: '01',
        title: 'Specification & Quotation',
        desc: 'Alignment on commodity grade, volume requirements, packing format, and transparent USD pricing.',
      },
      {
        step: '02',
        title: 'Quality Check & Packing',
        desc: 'Pre-shipment physical sorting, moisture check, and seaworthy bagging or carton loading.',
      },
      {
        step: '03',
        title: 'Export Documentation',
        desc: 'Complete commercial invoice, packing list, bill of lading coordination, and export compliance.',
      },
      {
        step: '04',
        title: 'International Dispatch',
        desc: 'Coordinated container stuffing and scheduled vessel handover through reliable freight partners.',
      },
    ],
  },
  id: {
    kicker: 'EKSPOR INTERNASIONAL',
    heading: 'Dirancang untuk perdagangan global dan logistik internasional.',
    intro:
      'Dari konsolidasi di Indonesia hingga keberangkatan kapal internasional, PT ZEFA KOMODITI NUSANTARA mengelola dokumentasi, ketahanan kemasan, serta transaksi USD yang transparan bagi pembeli mancanegara.',
    cta: 'Diskusikan Ketentuan Ekspor',
    telemetry: [
      { label: 'Pusat Asal', value: 'Kepulauan Indonesia' },
      { label: 'Mata Uang Dagang', value: 'Transaksi Internasional USD' },
      { label: 'Moda Logistik', value: 'Angkutan Laut & Kontainer Ekspor' },
    ],
    stages: [
      {
        step: '01',
        title: 'Spesifikasi & Penawaran',
        desc: 'Penyelarasan mutu komoditas, volume kebutuhan, format kemasan, dan harga USD yang transparan.',
      },
      {
        step: '02',
        title: 'Inspeksi Mutu & Pengemasan',
        desc: 'Penyortiran fisik pra-pengiriman, pengecekan kadar air, dan pengemasan tahan pengiriman laut.',
      },
      {
        step: '03',
        title: 'Dokumentasi Ekspor',
        desc: 'Kelengkapan invoice komersial, packing list, koordinasi bill of lading, dan kepatuhan ekspor.',
      },
      {
        step: '04',
        title: 'Pengiriman Internasional',
        desc: 'Stuffing kontainer terjadwal dan penyerahan muatan melalui mitra logistik terpercaya.',
      },
    ],
  },
}

function ExportSection({ lang = 'en', theme = 'dark' }) {
  const sectionRef = useRef(null)
  const [loadGlobe, setLoadGlobe] = useState(false)
  const copy = EXPORT_COPY[lang] || EXPORT_COPY.en

  // Load Three.js Export Globe chunk only when Export section approaches viewport
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setLoadGlobe(true)
          observer.disconnect()
        }
      },
      { rootMargin: '350px 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-export-reveal]',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.11,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="export"
      ref={sectionRef}
      className="zefa-editorial-section border-t border-gold-primary/12 py-24 sm:py-28 lg:py-36"
    >
      <div className="mx-auto w-full max-w-[1680px] px-6 sm:px-8 lg:px-10">
        {/* Top Asymmetric Split: Trade Copy + Interactive 3D Golden Globe */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div data-export-reveal className="lg:col-span-5">
            <div className="mb-5 flex items-center gap-4">
              <span className="zefa-editorial-kicker">{copy.kicker}</span>
              <span className="zefa-eyebrow-line w-16" aria-hidden="true" />
            </div>

            <h2 className="zefa-editorial-display text-4xl sm:text-5xl lg:text-[3.65rem]">
              {copy.heading}
            </h2>

            <p className="mt-6 max-w-lg text-sm leading-[1.85] font-light text-sand/85 sm:text-[15.5px]">
              {copy.intro}
            </p>

            {/* Clean Architectural Metadata List */}
            <dl className="mt-10 border-t border-gold-primary/18">
              {copy.telemetry.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col justify-between gap-1 border-b border-gold-primary/14 py-4 sm:flex-row sm:items-center"
                >
                  <dt className="text-[11px] tracking-[0.2em] text-gold-antique uppercase">
                    {row.label}
                  </dt>
                  <dd className="text-sm font-normal text-cream">{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-9">
              <a
                href="#contact"
                className="zefa-btn-outline inline-flex items-center gap-3 rounded-xl px-6 py-3 text-xs font-medium tracking-[0.14em] uppercase"
              >
                <span>{copy.cta}</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>

          {/* Right 7 Cols: Lazy-Loaded Interactive Three.js 3D Golden Globe */}
          <div
            data-export-reveal
            className="zefa-export-globe-wrap lg:col-span-7"
          >
            {loadGlobe ? (
              <Suspense
                fallback={
                  <div className="h-[360px] w-full sm:h-[440px] lg:h-[500px]" aria-hidden="true" />
                }
              >
                <ExportGlobeCanvas theme={theme} />
              </Suspense>
            ) : (
              <div className="h-[360px] w-full sm:h-[440px] lg:h-[500px]" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Bottom 4-Stage Open Editorial Export Cadence */}
        <div
          data-export-reveal
          className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4 lg:gap-10"
        >
          {copy.stages.map((stage) => (
            <div key={stage.step} className="zefa-export-step pt-6">
              <span className="font-serif text-2xl text-gold-light">{stage.step}</span>
              <h3 className="mt-3 text-base font-medium tracking-[0.01em] text-gold-champagne">
                {stage.title}
              </h3>
              <p className="mt-2.5 text-sm leading-[1.75] font-light text-sand/85">
                {stage.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default memo(ExportSection)
