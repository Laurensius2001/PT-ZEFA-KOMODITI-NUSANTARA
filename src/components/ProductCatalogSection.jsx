import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { resolveProductImage } from '../data/productAssets'
import { buildProductWhatsappUrl } from '../lib/whatsapp'
import produkPke from '../assets/produk/produk-1.webp'
import produkBriket from '../assets/produk/produk-2.webp'
import produkCharcoal from '../assets/produk/produk-3.webp'
import produkAgarwood from '../assets/produk/produk-4.webp'
import produkGreenbeans from '../assets/produk/produk-5.webp'

gsap.registerPlugin(ScrollTrigger)

const CATALOG_DATA = {
  en: {
    kicker: 'COMMODITY PORTFOLIO',
    heading: 'Five Indonesian origins, prepared for international trade.',
    lead: 'Each commodity is sourced, sorted, and prepared under strict handling discipline to meet commercial specifications for global buyers.',
    specLabels: {
      form: 'Physical Form',
      application: 'Primary Use',
      handling: 'Trade Format',
    },
    inquireLabel: 'Order via WhatsApp',
    items: [
      {
        id: 'pke',
        code: '01',
        name: 'Palm Kernel Expeller / Palm Kernel Meal (PKM)',
        shortName: 'Palm Kernel Expeller (PKM)',
        category: 'Agricultural Feed Material',
        image: produkPke,
        isPkm: true,
        summary:
          'Coarse, granular brown meal derived from mechanically pressed palm kernels, valued for consistent fiber and protein content in livestock nutrition.',
        details:
          'Hand-checked for uniform dark-brown granular texture and low foreign matter, prepared in export-ready woven sacks or bulk shipment formats.',
        specs: {
          form: 'Coarse brown granular meal',
          application: 'Animal feed & livestock formulation',
          handling: 'Export sacks & bulk container',
        },
      },
      {
        id: 'greenbeans',
        code: '02',
        name: 'Greenbeans',
        shortName: 'Greenbeans',
        category: 'Raw Specialty Coffee',
        image: produkGreenbeans,
        isPkm: false,
        summary:
          'Unroasted Indonesian green coffee beans selected for clean bean density, balanced moisture, and dependable roasting profiles.',
        details:
          'Carefully sorted and packed in breathable natural sacks to preserve aroma integrity throughout sea and air transit.',
        specs: {
          form: 'Raw unroasted green coffee beans',
          application: 'Commercial & specialty roasteries',
          handling: 'Natural burlap export sacks',
        },
      },
      {
        id: 'agarwood',
        code: '03',
        name: 'Agarwood',
        shortName: 'Agarwood',
        category: 'Aromatic Resinous Wood',
        image: produkAgarwood,
        isPkm: false,
        summary:
          'Resin-rich dark brown Indonesian agarwood chunks prized for warm woody fragrance and natural resin veining.',
        details:
          'Graded visually by resin saturation and heartwood character to serve perfumery, incense artisans, and high-value fragrance distillers.',
        specs: {
          form: 'Resinous dark heartwood chunks',
          application: 'Oud distillation, incense & perfumery',
          handling: 'Graded moisture-controlled lots',
        },
      },
      {
        id: 'charcoal',
        code: '04',
        name: 'Coconut Shell Charcoal',
        shortName: 'Coconut Shell Charcoal',
        category: 'High-Carbon Biomass',
        image: produkCharcoal,
        isPkm: false,
        summary:
          'Dense, clean-burning charcoal carbonized from mature Indonesian coconut shells with high fixed carbon and low ash residue.',
        details:
          'Screened to minimize fines and dust, engineered for industrial activated carbon feedstock, metallurgy, and high-heat culinary fuel.',
        specs: {
          form: 'Dense black carbonized shell chunks',
          application: 'Activated carbon & industrial fuel',
          handling: 'Screened bulk & woven bags',
        },
      },
      {
        id: 'briket',
        code: '05',
        name: 'Briket',
        shortName: 'Briket',
        category: 'Precision Fuel Briquettes',
        image: produkBriket,
        isPkm: false,
        summary:
          'Uniform square-cube coconut charcoal briquettes crafted for steady heat output, extended burn duration, and clean ash performance.',
        details:
          'Pressed for structural consistency and low smoke emission, packaged to specification for shisha, hospitality, and retail export buyers.',
        specs: {
          form: 'Precision square cube briquettes',
          application: 'Shisha, BBQ & clean-burn fuel',
          handling: 'Export cartons & private packing',
        },
      },
    ],
  },
  id: {
    kicker: 'PORTOFOLIO KOMODITAS',
    heading: 'Lima komoditas unggulan Indonesia, disiapkan untuk perdagangan internasional.',
    lead: 'Setiap komoditas melalui proses seleksi, penyortiran, dan penanganan terkontrol agar memenuhi spesifikasi pembeli global.',
    specLabels: {
      form: 'Bentuk Material',
      application: 'Aplikasi Utama',
      handling: 'Format Pengiriman',
    },
    inquireLabel: 'Tanya via WhatsApp',
    items: [
      {
        id: 'pke',
        code: '01',
        name: 'Palm Kernel Expeller / Palm Kernel Meal (PKM)',
        shortName: 'Palm Kernel Expeller (PKM)',
        category: 'Bahan Baku Pakan Ternak',
        image: produkPke,
        isPkm: true,
        summary:
          'Bungkil inti sawit bertekstur kasar dan berbutir cokelat dari ekstraksi mekanis inti sawit, bernilai tinggi untuk formulasi pakan ternak.',
        details:
          'Diperiksa secara menyeluruh untuk menjaga keseragaman butiran cokelat dan kebersihan material dalam karung ekspor maupun curah.',
        specs: {
          form: 'Butiran cokelat kasar (PKM)',
          application: 'Formulasi pakan ternak & nutrisi hewan',
          handling: 'Karung ekspor & kontainer curah',
        },
      },
      {
        id: 'greenbeans',
        code: '02',
        name: 'Greenbeans',
        shortName: 'Greenbeans',
        category: 'Biji Kopi Hijau Mentah',
        image: produkGreenbeans,
        isPkm: false,
        summary:
          'Biji kopi hijau Indonesia belum disangrai yang diseleksi untuk kepadatan biji, kadar air seimbang, dan karakter sangrai yang konsisten.',
        details:
          'Disortir dengan cermat dan dikemas dalam karung goni berpori untuk menjaga kualitas aroma selama pengiriman laut maupun udara.',
        specs: {
          form: 'Biji kopi hijau mentah pilihan',
          application: 'Roastery komersial & spesialti',
          handling: 'Karung goni standar ekspor',
        },
      },
      {
        id: 'agarwood',
        code: '03',
        name: 'Agarwood',
        shortName: 'Agarwood',
        category: 'Kayu Gaharu Beresin',
        image: produkAgarwood,
        isPkm: false,
        summary:
          'Potongan kayu gaharu Indonesia berwarna cokelat gelap kaya resin alami dengan karakter aroma kayu hangat yang khas.',
        details:
          'Diklasifikasikan secara visual berdasarkan kepadatan resin untuk kebutuhan parfum, dupa premium, dan penyulingan oud.',
        specs: {
          form: 'Potongan kayu gaharu gelap beresin',
          application: 'Penyulingan oud, dupa & wewangian',
          handling: 'Lot terseleksi terkendali kelembapan',
        },
      },
      {
        id: 'charcoal',
        code: '04',
        name: 'Coconut Shell Charcoal',
        shortName: 'Coconut Shell Charcoal',
        category: 'Biomassa Karbon Tinggi',
        image: produkCharcoal,
        isPkm: false,
        summary:
          'Arang tempurung kelapa tua Indonesia berdensitas tinggi dengan kadar karbon tinggi, pembakaran bersih, dan residu abu rendah.',
        details:
          'Diayak untuk meminimalkan serpihan halus, ideal sebagai bahan baku karbon aktif industri, metalurgi, dan bahan bakar panas tinggi.',
        specs: {
          form: 'Pecahan arang tempurung hitam padat',
          application: 'Bahan karbon aktif & bahan bakar industri',
          handling: 'Curah terayak & karung ekspor',
        },
      },
      {
        id: 'briket',
        code: '05',
        name: 'Briket',
        shortName: 'Briket',
        category: 'Briket Kubus Presisi',
        image: produkBriket,
        isPkm: false,
        summary:
          'Briket kubus presisi berbahan arang tempurung kelapa yang dirancang untuk panas stabil, durasi nyala panjang, dan abu minimal.',
        details:
          'Dicetak padat dengan emisi asap rendah, siap dikemas sesuai spesifikasi pembeli ekspor shisha, kuliner, maupun ritel.',
        specs: {
          form: 'Briket kubus padat seragam',
          application: 'Shisha, BBQ & bahan bakar bersih',
          handling: 'Karton ekspor & kemasan kustom',
        },
      },
    ],
  },
}

function ProductCatalogSection({
  lang = 'en',
  products = null,
  settings = null,
  activeProductId = 'pke',
  inspectRequest = null,
  onActiveProductChange,
}) {
  const sectionRef = useRef(null)
  const mobileListRef = useRef(null)
  const onActiveChangeRef = useRef(onActiveProductChange)
  const lastHandledSignalRef = useRef(0)
  const inspectSignal = inspectRequest?.signal || 0
  const [closedState, setClosedState] = useState({ id: null, signal: 0 })
  const [lightboxProduct, setLightboxProduct] = useState(null)

  const closedForId = closedState.signal === inspectSignal ? closedState.id : null
  const whatsappNumber = settings?.whatsapp || settings?.phone || '+62895637479952'

  useEffect(() => {
    onActiveChangeRef.current = onActiveProductChange
  }, [onActiveProductChange])

  const copy = CATALOG_DATA[lang] || CATALOG_DATA.en
  const catalogItems = useMemo(() => {
    if (!Array.isArray(products)) return copy.items
    const isId = lang === 'id'
    return products.map((item, idx) => ({
      id: item.id,
      code: String(idx + 1).padStart(2, '0'),
      name: item.name,
      shortName: item.shortName || item.name,
      category: isId ? item.categoryId || item.categoryEn : item.categoryEn || item.categoryId,
      image: resolveProductImage(item.image, { thumb: false }),
      isPkm: item.imageMode === 'cover',
      summary: isId ? item.summaryId || item.summaryEn : item.summaryEn || item.summaryId,
      details: isId ? item.detailsId || item.detailsEn : item.detailsEn || item.detailsId,
      specs: {
        form: isId ? item.specFormId || item.specFormEn : item.specFormEn || item.specFormId,
        application: isId
          ? item.specApplicationId || item.specApplicationEn
          : item.specApplicationEn || item.specApplicationId,
        handling: isId
          ? item.specHandlingId || item.specHandlingEn
          : item.specHandlingEn || item.specHandlingId,
      },
    }))
  }, [products, copy.items, lang])

  const productIdsKey = catalogItems.map((item) => item.id).join(',')
  const activeProduct =
    catalogItems.find((item) => item.id === activeProductId) || catalogItems[0]

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-catalog-reveal]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        },
      )

      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const rows = sectionRef.current?.querySelectorAll('[data-catalog-row-id]')
        rows?.forEach((row) => {
          const rowId = row.getAttribute('data-catalog-row-id')
          if (!rowId) return
          ScrollTrigger.create({
            trigger: row,
            start: 'top 52%',
            end: 'bottom 52%',
            onEnter: () => onActiveChangeRef.current?.(rowId),
            onEnterBack: () => onActiveChangeRef.current?.(rowId),
          })
        })
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [productIdsKey])

  // Scroll smoothly ONCE to the exact inspected product when clicked from Featured Products
  useEffect(() => {
    const signal = inspectRequest?.signal || 0
    const targetId = inspectRequest?.id || ''
    if (!signal || !targetId || signal === lastHandledSignalRef.current) return
    lastHandledSignalRef.current = signal

    const timer = window.setTimeout(() => {
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches
      const selector = isDesktop
        ? `[data-catalog-row-id="${targetId}"]`
        : `[data-catalog-mobile-id="${targetId}"]`
      const targetEl = sectionRef.current?.querySelector(selector) || sectionRef.current
      if (!targetEl) return

      const rect = targetEl.getBoundingClientRect()
      let targetTop

      if (isDesktop) {
        const offset = Math.max(110, Math.round((window.innerHeight - rect.height) * 0.45))
        targetTop = Math.max(0, rect.top + window.scrollY - offset)
      } else {
        // Subtract any still-collapsing accordion body height above targetEl so landing is pixel-exact
        let collapsingHeightAbove = 0
        const articles = mobileListRef.current?.querySelectorAll('article') || []
        for (const article of articles) {
          if (article === targetEl) break
          const collapseBody = article.querySelector('.zefa-catalog-mobile-collapse')
          if (collapseBody) {
            collapsingHeightAbove += collapseBody.getBoundingClientRect().height
          }
        }
        targetTop = Math.max(0, rect.top + window.scrollY - collapsingHeightAbove - 84)
      }

      window.dispatchEvent(
        new CustomEvent('zefa:scrollTo', {
          detail: { top: targetTop, duration: 1.05 },
        }),
      )
    }, 50)

    return () => window.clearTimeout(timer)
  }, [inspectRequest])

  // Close photo lightbox on Escape key
  useEffect(() => {
    if (!lightboxProduct) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setLightboxProduct(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxProduct])

  const handleMobileToggle = (productId, event) => {
    const isCurrentlyOpen = activeProduct.id === productId && closedForId !== productId
    if (isCurrentlyOpen) {
      setClosedState({ id: productId, signal: inspectSignal })
      return
    }

    const clickedArticle = event?.currentTarget?.closest('article')
    const prevOpenArticle = mobileListRef.current?.querySelector(
      '.zefa-catalog-mobile-item--open',
    )

    let collapsedHeightAbove = 0
    if (
      clickedArticle &&
      prevOpenArticle &&
      prevOpenArticle !== clickedArticle &&
      (prevOpenArticle.compareDocumentPosition(clickedArticle) &
        Node.DOCUMENT_POSITION_FOLLOWING)
    ) {
      const prevBody = prevOpenArticle.querySelector('.zefa-catalog-mobile-collapse')
      collapsedHeightAbove = prevBody ? prevBody.getBoundingClientRect().height + 24 : 0
    }

    const clickedDocTop = clickedArticle
      ? clickedArticle.getBoundingClientRect().top + window.scrollY
      : null

    setClosedState({ id: null, signal: inspectSignal })
    onActiveProductChange?.(productId)

    // Keep newly opened item anchored below navbar so its content expands downward in view
    if (clickedDocTop !== null && collapsedHeightAbove > 0) {
      const targetTop = Math.max(0, clickedDocTop - collapsedHeightAbove - 78)
      window.dispatchEvent(
        new CustomEvent('zefa:scrollTo', { detail: { top: targetTop } }),
      )
    }
  }

  if (!activeProduct) return null

  return (
    <section
      id="products"
      ref={sectionRef}
      className="zefa-editorial-section border-t border-gold-primary/12 pt-12 pb-20 sm:pt-16 sm:pb-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1680px] px-6 sm:px-8 lg:px-10">
        {/* Asymmetric Editorial Split: Sticky Left (Header + Visual Stage) & Scrolling Right (01–05) */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Sticky Left Column — stays locked while scrolling through 01–05 on desktop */}
          <div
            data-catalog-reveal
            className="lg:sticky lg:top-[84px] lg:col-span-6"
          >
            <div className="mb-7">
              <div className="mb-3.5 flex items-center gap-4">
                <span className="zefa-editorial-kicker">{copy.kicker}</span>
                <span className="zefa-eyebrow-line w-14" aria-hidden="true" />
              </div>
              <h2 className="zefa-editorial-display text-3xl sm:text-4xl lg:text-[2.65rem] xl:text-[2.95rem]">
                {copy.heading}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-[1.7] font-light text-sand/80">
                {copy.lead}
              </p>
            </div>

            {/* Desktop Specimen Visual Stage (Click photo to zoom/preview) */}
            <div className="zefa-catalog-stage hidden lg:block">
              <button
                type="button"
                onClick={() => setLightboxProduct(activeProduct)}
                aria-label={`View larger photo of ${activeProduct.name}`}
                className="group relative flex h-[340px] w-full cursor-zoom-in items-center justify-center p-8 text-left xl:h-[385px]"
              >
                <img
                  key={activeProduct.id}
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  width="1024"
                  height="1024"
                  loading="lazy"
                  decoding="async"
                  className={`zefa-catalog-specimen transition-transform duration-500 group-hover:scale-[1.03] ${
                    activeProduct.isPkm
                      ? 'zefa-catalog-specimen--pkm h-full w-full object-cover object-center'
                      : 'max-h-[84%] max-w-[84%] object-contain'
                  }`}
                />
                <div className="zefa-catalog-stage-vignette" aria-hidden="true" />

                {/* Top Subtle Category Label */}
                <div className="pointer-events-none absolute top-5 left-6 text-[11px] tracking-[0.2em] text-gold-light/85 uppercase">
                  {activeProduct.category}
                </div>

                {/* Subtle Zoom Hint Icon */}
                <div
                  className="pointer-events-none absolute top-5 right-6 inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold-primary/30 bg-obsidian/60 text-gold-champagne/80 opacity-0 backdrop-blur-xs transition-opacity duration-300 group-hover:opacity-100"
                  aria-hidden="true"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
                    <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                    <path
                      d="M9 6.5v5M6.5 9h5M13.5 13.5 17 17"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Bottom Caption Inside Stage */}
                <div className="pointer-events-none absolute right-6 bottom-5 left-6">
                  <h3 className="font-serif text-2xl font-normal text-gold-champagne xl:text-[1.75rem]">
                    {activeProduct.name}
                  </h3>
                  <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-cream/80 xl:text-[13px]">
                    {activeProduct.details}
                  </p>
                </div>
              </button>

              {/* Architectural Hairline Specs Bar */}
              <div className="grid grid-cols-3 border-t border-gold-primary/15 bg-obsidian/90">
                <div className="px-5 py-4">
                  <p className="text-[10px] tracking-[0.18em] text-gold-antique uppercase">
                    {copy.specLabels.form}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-cream/90">
                    {activeProduct.specs.form}
                  </p>
                </div>
                <div className="border-l border-gold-primary/15 px-5 py-4">
                  <p className="text-[10px] tracking-[0.18em] text-gold-antique uppercase">
                    {copy.specLabels.application}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-cream/90">
                    {activeProduct.specs.application}
                  </p>
                </div>
                <div className="border-l border-gold-primary/15 px-5 py-4">
                  <p className="text-[10px] tracking-[0.18em] text-gold-antique uppercase">
                    {copy.specLabels.handling}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-cream/90">
                    {activeProduct.specs.handling}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Mobile Collapsible Accordion (< lg) & Desktop Scrolling List (>= lg) */}
          <div data-catalog-reveal className="lg:col-span-6 lg:pt-4">
            {/* Mobile Collapsible Accordion (< lg) */}
            <div ref={mobileListRef} className="lg:hidden">
              {catalogItems.map((product) => {
                const isOpen =
                  product.id === activeProduct.id && closedForId !== product.id
                return (
                  <article
                    key={product.id}
                    data-catalog-mobile-id={product.id}
                    className={`zefa-catalog-mobile-item ${
                      isOpen ? 'zefa-catalog-mobile-item--open px-4 py-4' : 'px-1 py-4'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(event) => handleMobileToggle(product.id, event)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-start justify-between gap-4 text-left"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-serif text-lg transition-colors ${
                            isOpen ? 'text-gold-champagne' : 'text-gold-muted'
                          }`}
                        >
                          {product.code}
                        </span>
                        <div>
                          <p className="text-[10px] tracking-[0.18em] text-gold-antique uppercase">
                            {product.category}
                          </p>
                          <h3
                            className={`mt-1 font-serif text-xl leading-snug font-normal transition-colors ${
                              isOpen ? 'text-gold-champagne' : 'text-cream'
                            }`}
                          >
                            {product.name}
                          </h3>
                        </div>
                      </div>

                      <svg
                        className="zefa-catalog-mobile-arrow mt-2 h-4 w-4 shrink-0 text-gold-antique"
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M4 10h12m0 0-4.5-4.5M16 10l-4.5 4.5"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    {/* Smooth Collapsible Body (only expanded item shows photo, desc, specs & CTA) */}
                    <div className="zefa-catalog-mobile-collapse">
                      <div className="overflow-hidden">
                        <div className="pt-4">
                          {/* Studio Image Box (Clickable to preview full size) */}
                          <button
                            type="button"
                            onClick={() => setLightboxProduct(product)}
                            aria-label={`View larger photo of ${product.name}`}
                            className="zefa-catalog-mobile-stage flex h-48 w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-xl p-4"
                          >
                            <img
                              src={product.image}
                              alt={product.name}
                              width="1024"
                              height="1024"
                              loading="lazy"
                              decoding="async"
                              className={
                                product.isPkm
                                  ? 'zefa-catalog-specimen--pkm h-full w-full object-cover object-center'
                                  : 'max-h-[90%] max-w-[90%] object-contain'
                              }
                            />
                          </button>

                          {/* Description */}
                          <div className="mt-4 space-y-2.5 text-[13px] leading-[1.7] font-light text-sand/90">
                            <p>{product.summary}</p>
                            <p className="text-sand/75">{product.details}</p>
                          </div>

                          {/* Spec Key-Value Box */}
                          <dl className="zefa-catalog-mobile-specs mt-4 divide-y divide-gold-primary/15 rounded-xl px-4">
                            <div className="grid grid-cols-12 items-baseline gap-2 py-3 text-xs">
                              <dt className="col-span-5 text-[10px] tracking-[0.14em] text-gold-antique uppercase">
                                &bull; {copy.specLabels.form}
                              </dt>
                              <dd className="col-span-7 text-cream/90">
                                {product.specs.form}
                              </dd>
                            </div>
                            <div className="grid grid-cols-12 items-baseline gap-2 py-3 text-xs">
                              <dt className="col-span-5 text-[10px] tracking-[0.14em] text-gold-antique uppercase">
                                &bull; {copy.specLabels.application}
                              </dt>
                              <dd className="col-span-7 text-cream/90">
                                {product.specs.application}
                              </dd>
                            </div>
                            <div className="grid grid-cols-12 items-baseline gap-2 py-3 text-xs">
                              <dt className="col-span-5 text-[10px] tracking-[0.14em] text-gold-antique uppercase">
                                &bull; {copy.specLabels.handling}
                              </dt>
                              <dd className="col-span-7 text-cream/90">
                                {product.specs.handling}
                              </dd>
                            </div>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            {/* Desktop Scrolling Editorial Index List (>= lg — Unchanged) */}
            <div className="hidden lg:block">
              {catalogItems.map((product) => {
                const isSelected = product.id === activeProduct.id
                return (
                  <article
                    key={product.id}
                    data-catalog-row-id={product.id}
                    onMouseEnter={() => onActiveProductChange?.(product.id)}
                    onClick={() => onActiveProductChange?.(product.id)}
                    className={`zefa-catalog-row cursor-pointer px-6 py-12 ${
                      isSelected ? 'zefa-catalog-row--active' : ''
                    }`}
                  >
                    <div className="flex items-start gap-6">
                      <div className="flex items-baseline gap-7">
                        <span
                          className={`font-serif text-2xl transition-colors ${
                            isSelected ? 'text-gold-champagne' : 'text-gold-muted'
                          }`}
                        >
                          {product.code}
                        </span>
                        <div>
                          <p className="text-[11px] tracking-[0.2em] text-gold-antique uppercase">
                            {product.category}
                          </p>
                          <h3
                            className={`mt-1.5 font-serif text-[1.95rem] font-normal transition-colors ${
                              isSelected ? 'text-gold-champagne' : 'text-cream'
                            }`}
                          >
                            {product.name}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pl-12">
                      <p className="text-sm leading-[1.75] font-light text-sand/90">
                        {product.summary}
                      </p>

                      <div className="mt-5 flex items-center justify-between gap-4">
                        <a
                          href={buildProductWhatsappUrl({
                            whatsappNumber,
                            productName: product.name,
                            lang,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-gold-light uppercase transition-colors hover:text-gold-champagne"
                        >
                          <svg
                            className="h-3.5 w-3.5 shrink-0"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.29-1.65a11.88 11.88 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42Zm-8.46 18.32h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.85 9.85 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.87-9.9 9.87Zm5.43-7.41c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                          </svg>
                          <span>{copy.inquireLabel}</span>
                        </a>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      {/* Full-Size Product Photo Lightbox */}
      {lightboxProduct ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxProduct.name}
          onClick={() => setLightboxProduct(null)}
          className="zefa-photo-lightbox fixed inset-0 z-[100] flex items-center justify-center p-5 sm:p-8"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="zefa-photo-lightbox-frame relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxProduct(null)}
              aria-label="Close image preview"
              className="zefa-circle-btn absolute top-4 right-4 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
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

            <div className="flex max-h-[68vh] min-h-[280px] items-center justify-center overflow-hidden p-6 sm:p-10">
              <img
                src={lightboxProduct.image}
                alt={lightboxProduct.name}
                className="max-h-[62vh] w-auto max-w-full rounded-xl object-contain"
              />
            </div>

            <div className="border-t border-gold-primary/18 px-6 py-4 sm:px-7">
              <p className="text-[10.5px] tracking-[0.2em] text-gold-light uppercase">
                {lightboxProduct.category}
              </p>
              <h3 className="mt-1 font-serif text-2xl font-normal text-gold-champagne">
                {lightboxProduct.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-sand/85">
                {lightboxProduct.details || lightboxProduct.summary}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default ProductCatalogSection
