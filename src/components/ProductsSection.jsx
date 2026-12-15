import { memo, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { resolveProductCardVariant, resolveProductImage } from '../data/productAssets'
import produkPke from '../assets/produk/produk-1-sm.webp'
import produkBriket from '../assets/produk/produk-2-sm.webp'
import produkCharcoal from '../assets/produk/produk-3-sm.webp'
import produkAgarwood from '../assets/produk/produk-4-sm.webp'
import produkGreenbeans from '../assets/produk/produk-5-sm.webp'

const CURATED_CARD_SUBTITLES = {
  en: {
    pke: 'Brown pellets • Animal feed ingredient',
    greenbeans: 'Raw unroasted green coffee beans • Specialty grade',
    agarwood: 'Dark brown agarwood wood chunks • Premium oud',
    charcoal: 'Black charcoal • High carbon • Low ash',
    briket: 'Square Cube Briquettes • Activated Carbon Quality',
  },
  id: {
    pke: 'Bungkil inti sawit • Bahan baku pakan ternak',
    greenbeans: 'Biji kopi hijau mentah pilihan • Kualitas spesialti',
    agarwood: 'Potongan kayu gaharu cokelat gelap • Oud premium',
    charcoal: 'Arang tempurung kelapa • Karbon tinggi • Abu rendah',
    briket: 'Briket kubus presisi • Kualitas karbon aktif',
  },
}

const PRODUCTS_DATA = {
  en: {
    eyebrow: 'OUR PRODUCTS',
    heading: 'Premium quality commodities, exported worldwide.',
    items: [
      {
        id: 'pke',
        name: 'Palm Kernel Expeller',
        description: 'Brown pellets • Animal feed ingredient',
        image: produkPke,
        imgVariant: 'zefa-product-img--framed h-full w-full object-cover object-center',
      },
      {
        id: 'greenbeans',
        name: 'Greenbeans',
        description: 'Raw unroasted green coffee beans • Specialty grade',
        image: produkGreenbeans,
        imgVariant: 'zefa-product-img--cutout h-full w-full object-contain',
      },
      {
        id: 'agarwood',
        name: 'Agarwood',
        description: 'Dark brown agarwood wood chunks • Premium oud',
        image: produkAgarwood,
        imgVariant: 'zefa-product-img--cutout-lg h-full w-full object-contain',
      },
      {
        id: 'charcoal',
        name: 'Coconut Shell Charcoal',
        description: 'Black charcoal • High carbon • Low ash',
        image: produkCharcoal,
        imgVariant: 'zefa-product-img--cutout-md h-full w-full object-contain',
      },
      {
        id: 'briket',
        name: 'Briket',
        description: 'Square Cube Briquettes • Activated Carbon Quality',
        image: produkBriket,
        imgVariant: 'zefa-product-img--cutout-lg h-full w-full object-contain',
      },
    ],
  },
  id: {
    eyebrow: 'PRODUK KAMI',
    heading: 'Komoditas kualitas premium, diekspor ke seluruh dunia.',
    items: [
      {
        id: 'pke',
        name: 'Palm Kernel Expeller',
        description: 'Bungkil inti sawit • Bahan baku pakan ternak',
        image: produkPke,
        imgVariant: 'zefa-product-img--framed h-full w-full object-cover object-center',
      },
      {
        id: 'greenbeans',
        name: 'Greenbeans',
        description: 'Biji kopi hijau mentah pilihan • Kualitas spesialti',
        image: produkGreenbeans,
        imgVariant: 'zefa-product-img--cutout h-full w-full object-contain',
      },
      {
        id: 'agarwood',
        name: 'Agarwood',
        description: 'Potongan kayu gaharu cokelat gelap • Oud premium',
        image: produkAgarwood,
        imgVariant: 'zefa-product-img--cutout-lg h-full w-full object-contain',
      },
      {
        id: 'charcoal',
        name: 'Coconut Shell Charcoal',
        description: 'Arang tempurung kelapa • Karbon tinggi • Abu rendah',
        image: produkCharcoal,
        imgVariant: 'zefa-product-img--cutout-md h-full w-full object-contain',
      },
      {
        id: 'briket',
        name: 'Briket',
        description: 'Briket kubus presisi • Kualitas karbon aktif',
        image: produkBriket,
        imgVariant: 'zefa-product-img--cutout-lg h-full w-full object-contain',
      },
    ],
  },
}

function ProductsSection({ lang = 'en', products = null, onInspectProduct }) {
  const sectionRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const copy = PRODUCTS_DATA[lang] || PRODUCTS_DATA.en
  const items = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return copy.items
    const subtitleMap = CURATED_CARD_SUBTITLES[lang] || CURATED_CARD_SUBTITLES.en
    return products.slice(0, 5).map((item) => ({
      id: item.id,
      name: item.shortName || item.name,
      description:
        subtitleMap[item.id] ||
        (lang === 'id' ? item.categoryId || item.summaryId : item.categoryEn || item.summaryEn),
      image: resolveProductImage(item.image, { thumb: true }),
      imgVariant: resolveProductCardVariant(item),
    }))
  }, [products, copy.items, lang])

  const total = items.length

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-products-intro]',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          delay: 0.2,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      )

      gsap.fromTo(
        '[data-product-card]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          delay: 0.28,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total)
  }

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total)
  }

  return (
    <section
      id="featured-products"
      ref={sectionRef}
      className="zefa-section-ambient relative pt-0 pb-2 sm:pt-1 lg:pt-1 lg:pb-2"
    >
      <div className="zefa-gold-hairline mx-auto mb-3 max-w-[1680px] opacity-55" />

      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 md:gap-6 lg:flex-row lg:items-stretch lg:gap-7">
          {/* Left Intro Column */}
          <div
            data-products-intro
            className="flex shrink-0 flex-col justify-between py-1 lg:w-[220px] xl:w-[255px]"
          >
            <div>
              <div className="mb-2 inline-flex items-center gap-3 md:mb-3">
                <span className="text-[10px] font-medium tracking-[0.22em] text-gold-light/90 uppercase md:text-[10.5px]">
                  {copy.eyebrow}
                </span>
                <span className="zefa-eyebrow-line w-10" aria-hidden="true" />
              </div>

              <h2 className="font-serif text-[1.45rem] leading-[1.16] font-medium text-cream md:text-[1.75rem] xl:text-[2rem]">
                {copy.heading}
              </h2>
            </div>

            <div className="mt-5 hidden items-center gap-2.5 md:flex lg:mt-6">
              <button
                type="button"
                onClick={handlePrev}
                className="zefa-circle-btn inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                aria-label="Previous product"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M12.5 8h-9m0 0L7 4.5M3.5 8L7 11.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="zefa-circle-btn inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                aria-label="Next product"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 8h9m0 0L9 4.5M12.5 8L9 11.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Right 5 Commodity Cards (Horizontal rows on mobile, 5-col studio cards on desktop) */}
          <div className="grid flex-1 grid-cols-1 gap-2.5 md:grid-cols-3 md:gap-3.5 lg:grid-cols-5">
            {items.map((product, index) => {
              const isActive = index === activeIndex
              return (
                <article
                  key={product.id}
                  data-product-card
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`zefa-product-card group flex flex-row items-center rounded-xl md:flex-col md:items-stretch ${
                    isActive ? 'zefa-product-card--active' : ''
                  }`}
                >
                  {/* Product Visual */}
                  <div className="zefa-product-media">
                    <img
                      src={product.image}
                      alt={product.name}
                      width="480"
                      height="480"
                      decoding="async"
                      className={`zefa-product-img ${product.imgVariant}`}
                    />
                    <div className="zefa-product-media-fade hidden md:block" aria-hidden="true" />
                  </div>

                  {/* Info Band + Arrow */}
                  <div className="relative flex flex-1 items-center justify-between gap-2 px-3 py-2.5 md:flex-col md:items-stretch md:justify-between md:px-3.5 md:pt-1 md:pb-3.5">
                    <div className="md:pr-9">
                      <h3 className="text-[13px] leading-snug font-medium text-gold-champagne md:text-[13.5px] xl:text-[14.5px]">
                        {product.name}
                      </h3>
                      <p className="mt-0.5 text-[10px] leading-[1.4] text-sand/85 md:mt-1 md:text-[10.5px] md:leading-[1.45] xl:text-[11px]">
                        {product.description}
                      </p>
                    </div>

                    <a
                      href="#products"
                      onClick={() => onInspectProduct?.(product.id)}
                      className="zefa-circle-btn inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full md:absolute md:right-3 md:bottom-3"
                      aria-label={`Inspect ${product.name}`}
                    >
                      <svg
                        className="h-3 w-3"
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
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(ProductsSection)
