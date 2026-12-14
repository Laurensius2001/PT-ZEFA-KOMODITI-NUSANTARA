import { memo, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import aboutPhoto from '../assets/editorial/about-commodities.webp'

gsap.registerPlugin(ScrollTrigger)

const ABOUT_COPY = {
  en: {
    kicker: 'ABOUT US',
    manifesto:
      'Rooted in the Indonesian archipelago, structured for the precision of international commodity trade.',
    caption: 'Quality inspection & export preparation — Depok, West Java, Indonesia',
    paragraphs: [
      'PT ZEFA KOMODITI NUSANTARA is an Indonesian commodity enterprise dedicated to the production, commercial sales, and international export of selected agricultural and natural-origin materials.',
      'Operating from Depok, West Java, we connect Indonesia’s rich producing regions directly with overseas industrial buyers, roasters, and trade partners—combining hands-on material selection with disciplined export execution.',
    ],
    pillars: [
      {
        index: 'I',
        title: 'Production',
        text: 'Direct involvement in raw material sourcing, sorting, drying, and grading to uphold consistent physical specifications across every lot.',
      },
      {
        index: 'II',
        title: 'Sales',
        text: 'Transparent commercial terms, clear product documentation, and responsive communication tailored for long-term B2B buyers.',
      },
      {
        index: 'III',
        title: 'Export',
        text: 'Structured packing, export compliance, and USD international settlement built for dependable cross-border fulfillment.',
      },
    ],
  },
  id: {
    kicker: 'TENTANG KAMI',
    manifesto:
      'Berakar di kekayaan Nusantara, dibangun dengan ketepatan standar perdagangan komoditas internasional.',
    caption: 'Pemeriksaan mutu & persiapan ekspor — Depok, Jawa Barat, Indonesia',
    paragraphs: [
      'PT ZEFA KOMODITI NUSANTARA adalah perusahaan komoditas Indonesia yang berfokus pada produksi, penjualan, dan ekspor internasional bahan baku hasil bumi serta material alami pilihan.',
      'Beroperasi dari Depok, Jawa Barat, kami menghubungkan sentra produksi unggulan Indonesia secara langsung dengan pembeli industri, roastery, dan mitra dagang mancanegara melalui seleksi mutu ketat dan tata kelola ekspor yang disiplin.',
    ],
    pillars: [
      {
        index: 'I',
        title: 'Produksi',
        text: 'Keterlibatan langsung dalam pengadaan bahan baku, penyortiran, pengeringan, dan klasifikasi mutu untuk menjaga konsistensi setiap lot.',
      },
      {
        index: 'II',
        title: 'Penjualan',
        text: 'Ketentuan komersial yang transparan, dokumentasi produk yang jelas, serta komunikasi responsif bagi mitra B2B jangka panjang.',
      },
      {
        index: 'III',
        title: 'Ekspor',
        text: 'Pengemasan standar ekspor, kepatuhan dokumen perdagangan, dan penyelesaian transaksi internasional dalam USD yang aman.',
      },
    ],
  },
}

function AboutSection({ lang = 'en' }) {
  const sectionRef = useRef(null)
  const photoRef = useRef(null)
  const copy = ABOUT_COPY[lang] || ABOUT_COPY.en

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-about-reveal]',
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
        if (photoRef.current) {
          gsap.fromTo(
            photoRef.current,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: photoRef.current.parentElement,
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
      id="about"
      ref={sectionRef}
      className="zefa-editorial-section border-t border-gold-primary/12 py-24 sm:py-28 lg:py-36"
    >
      <div className="mx-auto w-full max-w-[1680px] px-6 sm:px-8 lg:px-10">
        {/* Top Editorial Manifesto */}
        <div data-about-reveal className="max-w-5xl pb-16 lg:pb-24">
          <div className="mb-5 flex items-center gap-4">
            <span className="zefa-editorial-kicker">{copy.kicker}</span>
            <span className="zefa-eyebrow-line w-16" aria-hidden="true" />
          </div>
          <h2 className="zefa-editorial-display text-4xl sm:text-5xl lg:text-[4rem]">
            {copy.manifesto}
          </h2>
        </div>

        {/* Asymmetric Editorial Split */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left 7 Cols: Documentary Photography with Subtle Parallax */}
          <figure data-about-reveal className="lg:col-span-7">
            <div className="zefa-editorial-frame aspect-[4/3] w-full">
              <img
                ref={photoRef}
                src={aboutPhoto}
                alt={copy.caption}
                width="1152"
                height="864"
                className="zefa-parallax-img h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="mt-4 flex items-center justify-between gap-4 text-xs tracking-[0.12em] text-sand/70 uppercase">
              <span>{copy.caption}</span>
              <span className="hidden h-px flex-1 bg-gold-primary/15 sm:block" aria-hidden="true" />
              <span className="text-gold-antique">PT ZEFA KOMODITI NUSANTARA</span>
            </figcaption>
          </figure>

          {/* Right 5 Cols: Editorial Narrative & Hairline Operational Pillars */}
          <div data-about-reveal className="lg:col-span-5 lg:pt-8">
            <div className="space-y-6">
              {copy.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'font-serif text-2xl leading-[1.45] font-normal text-cream sm:text-[1.65rem]'
                      : 'text-sm leading-[1.85] font-light text-sand/85 sm:text-[15.5px]'
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Three Hairline-Separated Business Pillars (No Boxed Cards) */}
            <div className="mt-12 border-t border-gold-primary/18">
              {copy.pillars.map((pillar) => (
                <div
                  key={pillar.index}
                  className="grid grid-cols-12 items-baseline gap-4 border-b border-gold-primary/15 py-6"
                >
                  <span className="col-span-2 font-serif text-lg text-gold-light">
                    {pillar.index}
                  </span>
                  <div className="col-span-10">
                    <h3 className="text-sm font-semibold tracking-[0.14em] text-gold-champagne uppercase">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-[1.75] font-light text-sand/85">
                      {pillar.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(AboutSection)
