import { memo, useEffect, useRef } from 'react'
import gsap from 'gsap'
import leafElement from '../assets/element/leaf-dew.webp'

const WHY_COPY = {
  en: {
    prefix: 'Why Choose',
    brand: 'ZEFA',
    features: [
      {
        id: 'worldwide',
        title: 'Worldwide Export',
        description:
          'Reliable shipping to 30+ countries with trusted logistics partners.',
        icon: 'globe',
      },
      {
        id: 'usd',
        title: 'USD Payment',
        description:
          'Secure international transactions in USD, transparent & compliant.',
        icon: 'usd',
      },
      {
        id: 'sustainable',
        title: 'Sustainable & Certified',
        description:
          'Sustainably sourced, certified quality, environmentally responsible.',
        icon: 'leaf',
      },
    ],
  },
  id: {
    prefix: 'Mengapa Memilih',
    brand: 'ZEFA',
    features: [
      {
        id: 'worldwide',
        title: 'Ekspor Global',
        description:
          'Pengiriman andal ke 30+ negara bersama mitra logistik terpercaya.',
        icon: 'globe',
      },
      {
        id: 'usd',
        title: 'Pembayaran USD',
        description:
          'Transaksi internasional dalam USD yang aman, transparan & patuh regulasi.',
        icon: 'usd',
      },
      {
        id: 'sustainable',
        title: 'Berkelanjutan & Tersertifikasi',
        description:
          'Sumber berkelanjutan, mutu tersertifikasi, dan ramah lingkungan.',
        icon: 'leaf',
      },
    ],
  },
}

function FeatureIcon({ type }) {
  if (type === 'globe') {
    return (
      <svg className="h-9 w-9 text-gold-light" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="13.5" stroke="currentColor" strokeWidth="1.4" />
        <ellipse cx="18" cy="18" rx="6.2" ry="13.5" stroke="currentColor" strokeWidth="1.3" />
        <path d="M5.5 13.5h25M5.5 22.5h25M18 4.5v27" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    )
  }

  if (type === 'usd') {
    return (
      <svg className="h-9 w-9 text-gold-light" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="13.5" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M18 10v16m4-12.5c0-1.6-1.8-2.7-4-2.7s-4 1.1-4 2.7c0 1.8 1.9 2.5 4 3 2.1.5 4 1.2 4 3.1 0 1.7-1.8 2.9-4 2.9s-4-1.2-4-2.9"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  return (
    <svg className="h-9 w-9 text-gold-light" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M27.5 8.5C17 8.5 9.5 14.5 9.5 24.5c0 1.2.1 2.2.3 3 1 .2 2 .3 3.2.3 10 0 15.5-7 14.5-19.3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 27.5L22 15"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function WhyChooseSection({ lang = 'en' }) {
  const sectionRef = useRef(null)
  const copy = WHY_COPY[lang] || WHY_COPY.en

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-why-item]',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          delay: 0.38,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="why-zefa"
      ref={sectionRef}
      className="relative overflow-x-clip pt-1 pb-8 sm:pt-1 sm:pb-9 lg:-mt-1 lg:pt-1 lg:pb-9"
    >
      <div className="mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-10">
        {/* Mobile Layout (< lg): Left Dew-Leaf Semicircle Dome + Right Heading & Stacked Compact Cards */}
        <div className="grid grid-cols-12 items-center gap-2 pt-3 lg:hidden">
          <div
            data-why-item
            className="zefa-why-mobile-visual col-span-4"
            aria-hidden="true"
          >
            <div className="zefa-why-mobile-dome">
              <img
                src={leafElement}
                alt=""
                width="768"
                height="768"
                decoding="async"
                className="zefa-why-mobile-leaf select-none"
              />
            </div>
            <div className="zefa-why-mobile-arc" />
          </div>

          <div className="col-span-8">
            <div data-why-item className="mb-3 flex items-start justify-between gap-2">
              <div>
                <p className="font-serif text-[1.3rem] leading-[1.15] font-medium text-cream">
                  {copy.prefix}
                </p>
                <p className="font-serif text-[1.75rem] leading-[1.05] font-semibold tracking-[0.06em] text-gold-champagne">
                  {copy.brand}
                </p>
              </div>

              <a
                href="#contact"
                className="zefa-circle-btn mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                aria-label="Learn more about ZEFA"
              >
                <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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

            <div className="space-y-2.5">
              {copy.features.map((feature) => (
                <div
                  key={feature.id}
                  data-why-item
                  className="zefa-feature-card flex items-center gap-3 rounded-xl px-3 py-2.5"
                >
                  <div className="shrink-0 scale-75">
                    <FeatureIcon type={feature.icon} />
                  </div>
                  <div>
                    <h3 className="text-[12.5px] font-semibold text-gold-champagne">
                      {feature.title}
                    </h3>
                    <p className="mt-0.5 text-[10px] leading-[1.4] text-sand/85">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Layout (>= lg): Unchanged */}
        <div className="hidden lg:flex lg:flex-row lg:items-center lg:gap-7">
          {/* Left Circular Golden-Arc Leaf Visual (matches mockup) */}
          <div
            data-why-item
            className="zefa-why-orb shrink-0 lg:w-[260px] xl:w-[295px]"
          >
            <div className="zefa-why-arc" aria-hidden="true" />
            <div className="zefa-why-arc-glow" aria-hidden="true" />
            <img
              src={leafElement}
              alt=""
              width="768"
              height="768"
              decoding="async"
              className="zefa-why-leaf select-none"
              aria-hidden="true"
            />

            <div className="relative z-10 pl-[118px] sm:pl-[126px]">
              <p className="font-serif text-[1.4rem] leading-[1.15] font-medium text-cream xl:text-[1.6rem]">
                {copy.prefix}
              </p>
              <p className="font-serif text-[2rem] leading-[1.05] font-semibold tracking-[0.06em] text-gold-champagne xl:text-[2.25rem]">
                {copy.brand}
              </p>
              <a
                href="#contact"
                className="zefa-circle-btn mt-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full"
                aria-label="Learn more about ZEFA"
              >
                <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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
          </div>

          {/* Right 3 Value Proposition Cards */}
          <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-3">
            {copy.features.map((feature) => (
              <div
                key={feature.id}
                data-why-item
                className="zefa-feature-card flex items-center gap-4 rounded-2xl px-5 py-4 xl:px-6"
              >
                <div className="shrink-0">
                  <FeatureIcon type={feature.icon} />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold tracking-[0.01em] text-gold-champagne">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-sand/85 xl:text-[12.5px]">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(WhyChooseSection)
