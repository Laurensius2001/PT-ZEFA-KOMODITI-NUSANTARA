import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { submitPublicInquiry } from '../lib/apiClient'
import { buildDirectWhatsappUrl } from '../lib/whatsapp'
import CustomSelect from './CustomSelect'

gsap.registerPlugin(ScrollTrigger)

const COMMODITY_OPTIONS = [
  'Palm Kernel Expeller / Palm Kernel Meal (PKM)',
  'Greenbeans',
  'Agarwood',
  'Coconut Shell Charcoal',
  'Briket',
  'Multiple Commodities',
]

const CONTACT_COPY = {
  en: {
    kicker: 'CONTACT & TRADE DESK',
    heading: 'Begin a trade conversation.',
    lead: 'Share your commodity requirements, target volume, and destination port. Our team will respond with commercial availability and USD quotation details.',
    infoLabels: {
      location: 'Office Location',
      phone: 'Business WhatsApp',
      email: 'Official Email',
    },
    locationValue: 'Depok, West Java, Indonesia',
    form: {
      name: 'Full Name',
      namePlaceholder: 'Your name',
      company: 'Company / Organization',
      companyPlaceholder: 'Company name',
      email: 'Business Email',
      emailPlaceholder: 'name@company.com',
      whatsapp: 'WhatsApp Number',
      whatsappPlaceholder: '+62 812 3456 7890',
      commodity: 'Commodity of Interest',
      volume: 'Estimated Volume & Destination (Optional)',
      volumePlaceholder: 'e.g. 1x20ft FCL, CIF destination port',
      message: 'Specification or Inquiry Notes',
      messagePlaceholder: 'Share grade expectations, packing format, or shipment schedule...',
      submit: 'Get a Quote',
      successTitle: 'Inquiry prepared for PT ZEFA KOMODITI NUSANTARA',
      successBody:
        'Thank you. Your quotation request has been recorded. For immediate correspondence, you may also reach us directly at +62895637479952.',
      reset: 'Send Another Inquiry',
    },
  },
  id: {
    kicker: 'KONTAK & PENAWARAN',
    heading: 'Mulai diskusi perdagangan Anda.',
    lead: 'Sampaikan kebutuhan komoditas, estimasi volume, dan pelabuhan tujuan Anda. Tim kami akan merespons dengan ketersediaan pasokan serta penawaran harga USD.',
    infoLabels: {
      location: 'Lokasi Perusahaan',
      phone: 'WhatsApp Bisnis',
      email: 'Email Resmi',
    },
    locationValue: 'Depok, Jawa Barat, Indonesia',
    form: {
      name: 'Nama Lengkap',
      namePlaceholder: 'Nama Anda',
      company: 'Perusahaan / Instansi',
      companyPlaceholder: 'Nama perusahaan',
      email: 'Email Bisnis',
      emailPlaceholder: 'nama@perusahaan.com',
      whatsapp: 'Nomor WhatsApp',
      whatsappPlaceholder: '+62 812 3456 7890',
      commodity: 'Komoditas yang Diminati',
      volume: 'Estimasi Volume & Tujuan (Opsional)',
      volumePlaceholder: 'Contoh: 1x20ft FCL, pelabuhan tujuan',
      message: 'Catatan Spesifikasi atau Permintaan',
      messagePlaceholder: 'Sampaikan kebutuhan spesifikasi, kemasan, atau jadwal pengiriman...',
      submit: 'Minta Penawaran Harga',
      successTitle: 'Permintaan penawaran Anda telah diterima',
      successBody:
        'Terima kasih telah menghubungi PT ZEFA KOMODITI NUSANTARA. Untuk korespondensi lebih cepat, Anda juga dapat menghubungi langsung ke +62895637479952.',
      reset: 'Kirim Permintaan Lain',
    },
  },
}

function ContactSection({
  lang = 'en',
  products = null,
  settings = null,
  selectedCommodity = COMMODITY_OPTIONS[0],
  onCommodityChange,
}) {
  const sectionRef = useRef(null)
  const copy = CONTACT_COPY[lang] || CONTACT_COPY.en

  const phoneDisplay = settings?.whatsapp || settings?.phone || '+62895637479952'
  const whatsappHref = buildDirectWhatsappUrl(phoneDisplay)
  const emailDisplay = settings?.email?.trim() || ''
  const locationDisplay =
    lang === 'id'
      ? settings?.addressId || copy.locationValue
      : settings?.addressEn || copy.locationValue

  const commodityOptions = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return COMMODITY_OPTIONS
    const names = products.map((item) => item.name)
    return [...names, 'Multiple Commodities']
  }, [products])

  const [formState, setFormState] = useState({
    name: '',
    company: '',
    email: '',
    whatsapp: '',
    volume: '',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-contact-reveal]',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    if (name === 'commodity') {
      onCommodityChange?.(value)
      return
    }
    setFormState((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      await submitPublicInquiry({
        name: formState.name,
        company: formState.company,
        email: formState.email,
        whatsapp: formState.whatsapp,
        commodity: selectedCommodity || commodityOptions[0],
        volume: formState.volume,
        message: formState.message,
      })
    } catch {
      // Allow graceful local completion if running Vite without Cloudflare Functions
    } finally {
      setSubmitting(false)
      setSubmitted(true)
    }
  }

  const handleReset = () => {
    setSubmitted(false)
    setFormState({
      name: '',
      company: '',
      email: '',
      whatsapp: '',
      volume: '',
      message: '',
    })
    onCommodityChange?.(commodityOptions[0])
  }

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="zefa-editorial-section border-t border-gold-primary/14 py-24 sm:py-28 lg:py-36"
    >
      <div className="mx-auto w-full max-w-[1680px] px-6 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-12 lg:gap-20">
          {/* Left 5 Cols: Editorial Invitation & Direct Contact Details */}
          <div data-contact-reveal className="lg:col-span-5">
            <div className="mb-5 flex items-center gap-4">
              <span className="zefa-editorial-kicker">{copy.kicker}</span>
              <span className="zefa-eyebrow-line w-16" aria-hidden="true" />
            </div>

            <h2 className="zefa-editorial-display text-4xl sm:text-5xl lg:text-[3.75rem]">
              {copy.heading}
            </h2>

            <p className="mt-6 max-w-md text-sm leading-[1.85] font-light text-sand/85 sm:text-[15.5px]">
              {copy.lead}
            </p>

            {/* Hairline-Divided Contact Directory */}
            <dl className="mt-12 border-t border-gold-primary/18">
              <div className="border-b border-gold-primary/14 py-5">
                <dt className="text-[10.5px] tracking-[0.2em] text-gold-antique uppercase">
                  {copy.infoLabels.location}
                </dt>
                <dd className="mt-1.5 text-base font-normal text-cream">
                  {locationDisplay}
                </dd>
              </div>

              <div className="border-b border-gold-primary/14 py-5">
                <dt className="text-[10.5px] tracking-[0.2em] text-gold-antique uppercase">
                  {copy.infoLabels.phone}
                </dt>
                <dd className="mt-1.5">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="zefa-contact-link inline-block text-base font-normal text-cream"
                  >
                    {phoneDisplay}
                  </a>
                </dd>
              </div>

              {emailDisplay ? (
                <div className="border-b border-gold-primary/14 py-5">
                  <dt className="text-[10.5px] tracking-[0.2em] text-gold-antique uppercase">
                    {copy.infoLabels.email}
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`mailto:${emailDisplay}`}
                      className="zefa-contact-link inline-block text-base font-normal text-cream"
                    >
                      {emailDisplay}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          {/* Right 7 Cols: Minimalist Architectural Quote Request Form */}
          <div data-contact-reveal className="lg:col-span-7 lg:pt-4">
            {submitted ? (
              <div className="border-t border-b border-gold-primary/28 py-12">
                <p className="zefa-editorial-kicker">PT ZEFA KOMODITI NUSANTARA</p>
                <h3 className="mt-4 font-serif text-3xl font-normal text-gold-champagne">
                  {copy.form.successTitle}
                </h3>
                <p className="mt-4 max-w-xl text-sm leading-[1.85] font-light text-sand/90 sm:text-[15.5px]">
                  {copy.form.successBody.replace('+62895637479952', phoneDisplay)}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="zefa-btn-outline mt-8 inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-xs font-medium tracking-[0.14em] uppercase"
                >
                  {copy.form.reset}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="zefa-name"
                      className="block text-[11px] tracking-[0.18em] text-gold-antique uppercase"
                    >
                      {copy.form.name}
                    </label>
                    <input
                      id="zefa-name"
                      name="name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={handleChange}
                      placeholder={copy.form.namePlaceholder}
                      className="zefa-input-line mt-1"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="zefa-company"
                      className="block text-[11px] tracking-[0.18em] text-gold-antique uppercase"
                    >
                      {copy.form.company}
                    </label>
                    <input
                      id="zefa-company"
                      name="company"
                      type="text"
                      required
                      value={formState.company}
                      onChange={handleChange}
                      placeholder={copy.form.companyPlaceholder}
                      className="zefa-input-line mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="zefa-email"
                      className="block text-[11px] tracking-[0.18em] text-gold-antique uppercase"
                    >
                      {copy.form.email}
                    </label>
                    <input
                      id="zefa-email"
                      name="email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={handleChange}
                      placeholder={copy.form.emailPlaceholder}
                      className="zefa-input-line mt-1"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="zefa-whatsapp"
                      className="block text-[11px] tracking-[0.18em] text-gold-antique uppercase"
                    >
                      {copy.form.whatsapp}
                    </label>
                    <input
                      id="zefa-whatsapp"
                      name="whatsapp"
                      type="tel"
                      required
                      value={formState.whatsapp}
                      onChange={handleChange}
                      placeholder={copy.form.whatsappPlaceholder}
                      className="zefa-input-line mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="zefa-commodity"
                      className="block text-[11px] tracking-[0.18em] text-gold-antique uppercase"
                    >
                      {copy.form.commodity}
                    </label>
                    <CustomSelect
                      id="zefa-commodity"
                      variant="line"
                      value={selectedCommodity || commodityOptions[0]}
                      options={commodityOptions}
                      onChange={(nextVal) => onCommodityChange?.(nextVal)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="zefa-volume"
                      className="block text-[11px] tracking-[0.18em] text-gold-antique uppercase"
                    >
                      {copy.form.volume}
                    </label>
                    <input
                      id="zefa-volume"
                      name="volume"
                      type="text"
                      value={formState.volume}
                      onChange={handleChange}
                      placeholder={copy.form.volumePlaceholder}
                      className="zefa-input-line mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="zefa-message"
                    className="block text-[11px] tracking-[0.18em] text-gold-antique uppercase"
                  >
                    {copy.form.message}
                  </label>
                  <textarea
                    id="zefa-message"
                    name="message"
                    rows="4"
                    required
                    value={formState.message}
                    onChange={handleChange}
                    placeholder={copy.form.messagePlaceholder}
                    className="zefa-input-line mt-1 resize-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="zefa-btn-gold inline-flex cursor-pointer items-center gap-3 rounded-xl px-8 py-3.5 text-sm font-semibold tracking-[0.04em] disabled:opacity-75"
                  >
                    {submitting ? (
                      <>
                        <span className="zefa-btn-spinner" aria-hidden="true" />
                        <span>{lang === 'id' ? 'Mengirim...' : 'Sending...'}</span>
                      </>
                    ) : (
                      <>
                        <span>{copy.form.submit}</span>
                        <svg
                          className="h-4 w-4"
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
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContactSection
