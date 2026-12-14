import { memo, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import plantationPhoto from '../assets/editorial/sustainability-plantation.webp'
import craftPhoto from '../assets/editorial/sustainability-craft.webp'

gsap.registerPlugin(ScrollTrigger)

const SUSTAINABILITY_COPY = {
  en: {
    kicker: 'SUSTAINABILITY',
    bannerTitle: 'Stewardship that begins at the soil.',
    bannerLead:
      'True commodity quality cannot be separated from the landscapes and communities that nurture it.',
    craftCaption: 'Natural Indonesian raw materials — agarwood, green coffee, coconut shell & flora',
    quote:
      'We approach every harvest with long-term accountability—honoring natural resources, respecting partner growers, and turning agricultural by-products into enduring global value.',
    commitments: [
      {
        num: '01',
        title: 'Responsible Sourcing',
        body: 'Working directly with local Indonesian agricultural producers and processors to encourage mindful harvesting practices and fair, reliable commercial relationships.',
      },
      {
        num: '02',
        title: 'Circular Material Utilization',
        body: 'Elevating coconut shells into high-carbon charcoal and briquettes, and transforming palm kernels into nutritious meal—maximizing value from every natural yield.',
      },
      {
        num: '03',
        title: 'Disciplined Quality & Longevity',
        body: 'Prioritizing careful drying, natural storage, and consistent batch inspection so every shipment arrives cleanly with minimal waste across the supply chain.',
      },
    ],
  },
  id: {
    kicker: 'KEBERLANJUTAN',
    bannerTitle: 'Tanggung jawab yang dimulai dari sumbernya.',
    bannerLead:
      'Kualitas komoditas sejati tidak dapat dipisahkan dari kelestarian alam dan masyarakat yang merawatnya.',
    craftCaption: 'Material organik alami Indonesia — gaharu, biji kopi hijau, tempurung kelapa & flora',
    quote:
      'Kami memandang setiap hasil bumi dengan tanggung jawab jangka panjang—menghormati kelestarian alam, menjaga kemitraan dengan petani lokal, dan memberi nilai tambah berkelanjutan pada setiap komoditas.',
    commitments: [
      {
        num: '01',
        title: 'Pengadaan yang Bertanggung Jawab',
        body: 'Bekerja langsung bersama petani dan pengolah lokal di Indonesia untuk mendorong praktik panen yang bijak serta hubungan dagang yang adil dan berkelanjutan.',
      },
      {
        num: '02',
        title: 'Pemanfaatan Material Alami Secara Utuh',
        body: 'Mengolah tempurung kelapa menjadi arang dan briket berkarbon tinggi serta inti sawit menjadi bungkil bernutrisi—memaksimalkan nilai guna setiap hasil alam.',
      },
      {
        num: '03',
        title: 'Disiplin Mutu & Keberlangsungan',
        body: 'Mengutamakan pengeringan yang tepat, penyimpanan alami, dan pemeriksaan lot konsisten agar setiap pengiriman terjaga mutunya dengan limbah minimal.',
      },
    ],
  },
}

function SustainabilitySection({ lang = 'en' }) {
  const sectionRef = useRef(null)
  const bannerImgRef = useRef(null)
  const craftImgRef = useRef(null)
  const copy = SUSTAINABILITY_COPY[lang] || SUSTAINABILITY_COPY.en

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-sustain-reveal]',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        },
      )

      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        if (bannerImgRef.current) {
          gsap.fromTo(
            bannerImgRef.current,
            { yPercent: -9 },
            {
              yPercent: 9,
              ease: 'none',
              scrollTrigger: {
                trigger: bannerImgRef.current.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          )
        }

        if (craftImgRef.current) {
          gsap.fromTo(
            craftImgRef.current,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: craftImgRef.current.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          )
        }
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="sustainability"
      ref={sectionRef}
      className="zefa-editorial-section pt-8 pb-24 sm:pb-28 lg:pb-36"
    >
      {/* Full-Bleed Cinematic Landscape Banner */}
      <div className="zefa-cinema-banner relative flex min-h-[460px] w-full items-end sm:min-h-[540px] lg:min-h-[620px]">
        <img
          ref={bannerImgRef}
          src={plantationPhoto}
          alt={copy.bannerTitle}
          width="1344"
          height="756"
          className="zefa-parallax-img absolute inset-0 h-full w-full object-cover object-center"
          loading="lazy"
          decoding="async"
        />
        <div className="zefa-cinema-scrim" aria-hidden="true" />

        <div className="relative z-10 mx-auto w-full max-w-[1680px] px-6 pt-28 pb-16 sm:px-8 lg:px-10 lg:pb-20">
          <div data-sustain-reveal className="max-w-3xl">
            <div className="mb-5 flex items-center gap-4">
              <span className="zefa-editorial-kicker">{copy.kicker}</span>
              <span className="zefa-eyebrow-line w-16" aria-hidden="true" />
            </div>
            <h2 className="zefa-editorial-display text-4xl sm:text-5xl lg:text-[4.25rem]">
              {copy.bannerTitle}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-[1.75] font-light text-cream/85 sm:text-lg">
              {copy.bannerLead}
            </p>
          </div>
        </div>
      </div>

      {/* Magazine Editorial Spread Below Banner */}
      <div className="mx-auto mt-16 w-full max-w-[1680px] px-6 sm:mt-20 sm:px-8 lg:mt-24 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left 5 Cols: Macro Organic Materials Photography */}
          <figure data-sustain-reveal className="lg:col-span-5">
            <div className="zefa-editorial-frame aspect-[3/4] w-full">
              <img
                ref={craftImgRef}
                src={craftPhoto}
                alt={copy.craftCaption}
                width="864"
                height="1152"
                className="zefa-parallax-img h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="mt-4 text-xs tracking-[0.12em] text-sand/70 uppercase">
              {copy.craftCaption}
            </figcaption>
          </figure>

          {/* Right 7 Cols: Editorial Pull-Quote + Hairline Commitments */}
          <div data-sustain-reveal className="lg:col-span-7 lg:pt-8 lg:pl-8">
            <blockquote className="font-serif text-2xl leading-[1.45] font-normal text-gold-champagne/95 sm:text-3xl lg:text-[2.15rem]">
              &ldquo;{copy.quote}&rdquo;
            </blockquote>

            <div className="mt-14 border-t border-gold-primary/18">
              {copy.commitments.map((item) => (
                <div
                  key={item.num}
                  className="grid grid-cols-1 gap-4 border-b border-gold-primary/15 py-8 sm:grid-cols-12 sm:gap-6"
                >
                  <span className="font-serif text-xl text-gold-light sm:col-span-2">
                    {item.num}
                  </span>
                  <h3 className="text-base font-medium tracking-[0.02em] text-cream sm:col-span-4">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-[1.8] font-light text-sand/85 sm:col-span-6">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(SustainabilitySection)
