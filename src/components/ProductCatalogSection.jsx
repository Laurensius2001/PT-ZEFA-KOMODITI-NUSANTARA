import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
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
    inquireLabel: 'Request Quote',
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
    inquireLabel: 'Minta Penawaran',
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
  activeProductId = 'pke',
  onActiveProductChange,
  onSelectForQuote,
}) {
  const sectionRef = useRef(null)
  const onActiveChangeRef = useRef(onActiveProductChange)

  useEffect(() => {
    onActiveChangeRef.current = onActiveProductChange
  }, [onActiveProductChange])

  const copy = CATALOG_DATA[lang] || CATALOG_DATA.en
  const activeProduct =
    copy.items.find((item) => item.id === activeProductId) || copy.items[0]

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
  }, [])

  const handleQuoteRequest = (productName) => {
    if (onSelectForQuote) {
      onSelectForQuote(productName)
    }
  }

  return (
    <section
      id="products"
      ref={sectionRef}
      className="zefa-editorial-section border-t border-gold-primary/12 py-20 sm:py-24 lg:py-28"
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

            {/* Desktop Specimen Visual Stage */}
            <div className="zefa-catalog-stage hidden lg:block">
              <div className="relative flex h-[340px] items-center justify-center p-8 xl:h-[385px]">
                <img
                  key={activeProduct.id}
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  width="1024"
                  height="1024"
                  loading="lazy"
                  decoding="async"
                  className={`zefa-catalog-specimen ${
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

                {/* Bottom Caption Inside Stage */}
                <div className="pointer-events-none absolute right-6 bottom-5 left-6">
                  <h3 className="font-serif text-2xl font-normal text-gold-champagne xl:text-[1.75rem]">
                    {activeProduct.name}
                  </h3>
                  <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-cream/80 xl:text-[13px]">
                    {activeProduct.details}
                  </p>
                </div>
              </div>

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

          {/* Right Scrolling Editorial Index List (01–05) */}
          <div data-catalog-reveal className="lg:col-span-6 lg:pt-4">
            <div>
              {copy.items.map((product) => {
                const isSelected = product.id === activeProduct.id
                return (
                  <article
                    key={product.id}
                    data-catalog-row-id={product.id}
                    onMouseEnter={() => onActiveProductChange?.(product.id)}
                    onClick={() => onActiveProductChange?.(product.id)}
                    className={`zefa-catalog-row cursor-pointer px-4 py-9 sm:px-6 sm:py-11 lg:py-12 ${
                      isSelected ? 'zefa-catalog-row--active' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex items-baseline gap-5 sm:gap-7">
                        <span
                          className={`font-serif text-xl transition-colors sm:text-2xl ${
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
                            className={`mt-1.5 font-serif text-2xl font-normal transition-colors sm:text-[1.95rem] ${
                              isSelected ? 'text-gold-champagne' : 'text-cream'
                            }`}
                          >
                            {product.name}
                          </h3>
                        </div>
                      </div>

                      <svg
                        className="zefa-catalog-row-arrow mt-2 h-5 w-5 shrink-0 text-gold-antique"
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
                    </div>

                    {/* Mobile Inline Image Preview */}
                    <div className="mt-5 overflow-hidden border border-gold-primary/15 bg-obsidian-soft lg:hidden">
                      <div className="relative flex h-56 items-center justify-center p-4">
                        <img
                          src={product.image}
                          alt={product.name}
                          width="1024"
                          height="1024"
                          className={
                            product.isPkm
                              ? 'zefa-catalog-specimen--pkm h-full w-full object-cover object-center'
                              : 'max-h-full max-w-full object-contain'
                          }
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </div>

                    <div className="mt-4 pl-0 sm:pl-12">
                      <p className="text-sm leading-[1.75] font-light text-sand/90">
                        {product.summary}
                      </p>

                      {/* Mobile Specs Summary */}
                      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-gold-primary/12 pt-4 text-xs text-cream/85 sm:grid-cols-3 lg:hidden">
                        <div>
                          <span className="block text-[10px] tracking-[0.16em] text-gold-antique uppercase">
                            {copy.specLabels.form}
                          </span>
                          <span className="mt-1 block">{product.specs.form}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] tracking-[0.16em] text-gold-antique uppercase">
                            {copy.specLabels.application}
                          </span>
                          <span className="mt-1 block">{product.specs.application}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] tracking-[0.16em] text-gold-antique uppercase">
                            {copy.specLabels.handling}
                          </span>
                          <span className="mt-1 block">{product.specs.handling}</span>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-4">
                        <a
                          href="#contact"
                          onClick={(event) => {
                            event.stopPropagation()
                            handleQuoteRequest(product.name)
                          }}
                          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-gold-light uppercase transition-colors hover:text-gold-champagne"
                        >
                          <span>{copy.inquireLabel}</span>
                          <span aria-hidden="true">&rarr;</span>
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
    </section>
  )
}

export default ProductCatalogSection
