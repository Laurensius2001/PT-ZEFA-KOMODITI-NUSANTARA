import { memo } from 'react'
import logoImg from '../assets/logo.png'
import { buildDirectWhatsappUrl } from '../lib/whatsapp'

const FOOTER_COPY = {
  en: {
    description:
      'Your trusted partner for Indonesian sustainable commodities export. Committed to quality, sustainability, and global trade excellence.',
    contactTitle: 'Contact',
    address: 'Depok, West Java, Indonesia',
    rights: 'All Rights Reserved.',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
  },
  id: {
    description:
      'Mitra terpercaya Anda untuk ekspor komoditas berkelanjutan Indonesia. Berkomitmen pada kualitas, keberlanjutan, dan keunggulan perdagangan global.',
    contactTitle: 'Kontak',
    address: 'Depok, Jawa Barat, Indonesia',
    rights: 'Hak Cipta Dilindungi.',
    privacy: 'Kebijakan Privasi',
    terms: 'Syarat & Ketentuan',
  },
}

const CURRENT_YEAR = new Date().getFullYear()

function Footer({ lang = 'en', settings = null }) {
  const copy = FOOTER_COPY[lang] || FOOTER_COPY.en
  const addressDisplay =
    lang === 'id' ? settings?.addressId || copy.address : settings?.addressEn || copy.address
  const phoneDisplay = settings?.whatsapp || settings?.phone || '+62895637479952'
  const whatsappHref = buildDirectWhatsappUrl(phoneDisplay)
  const emailDisplay = settings?.email?.trim() || ''

  return (
    <footer className="zefa-footer relative mt-0">
      <div className="mx-auto w-full max-w-[1680px] px-6 py-12 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center md:col-span-5">
            <img
              src={logoImg}
              alt="PT ZEFA KOMODITI NUSANTARA"
              width="440"
              height="325"
              loading="lazy"
              decoding="async"
              className="zefa-logo-glow h-14 w-auto shrink-0 object-contain"
            />
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-champagne uppercase">
                PT ZEFA KOMODITI NUSANTARA
              </p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-sand/80">
                {copy.description}
              </p>
            </div>
          </div>

          {/* Contact Details */}
          <div className="md:col-span-4 md:border-l md:border-gold-primary/15 md:pl-8">
            <h4 className="text-sm font-semibold tracking-[0.04em] text-gold-champagne">
              {copy.contactTitle}
            </h4>
            <ul className="mt-3 space-y-2.5 text-xs text-sand/85">
              <li className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-gold-light"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M10 17.5s6-4.8 6-9.5a6 6 0 1 0-12 0c0 4.7 6 9.5 6 9.5Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                <span>{addressDisplay}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-gold-light"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 3.5h3l1.3 3.4-1.8 1.4a10 10 0 0 0 4.7 4.7l1.4-1.8 3.4 1.3v3a1.5 1.5 0 0 1-1.6 1.5C8.5 16.5 3.5 11.5 3 5.1a1.5 1.5 0 0 1 1.5-1.6Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </svg>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-gold-champagne"
                >
                  {phoneDisplay}
                </a>
              </li>
              {emailDisplay ? (
                <li className="flex items-center gap-2.5">
                  <svg
                    className="h-4 w-4 shrink-0 text-gold-light"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="2.5"
                      y="4.5"
                      width="15"
                      height="11"
                      rx="1.8"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <path
                      d="m3.5 6 6.5 4.8L16.5 6"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <a
                    href={`mailto:${emailDisplay}`}
                    className="transition-colors hover:text-gold-champagne"
                  >
                    {emailDisplay}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          {/* Subtle Dotted Global Export Silhouette */}
          <div className="hidden justify-end md:col-span-3 md:flex" aria-hidden="true">
            <svg
              className="zefa-world-dots h-24 w-auto text-gold-light"
              viewBox="0 0 240 100"
              fill="currentColor"
            >
              {/* Stylized dotted world cluster accent */}
              {[
                [26, 26], [34, 24], [42, 26], [50, 28], [32, 34], [40, 34], [48, 36],
                [38, 42], [46, 44], [52, 54], [58, 62], [62, 70], [56, 76], [64, 80],
                [104, 22], [112, 20], [120, 22], [128, 24], [108, 30], [116, 30], [124, 32],
                [112, 40], [120, 42], [128, 46], [120, 54], [126, 62], [122, 70],
                [144, 24], [152, 22], [160, 24], [168, 26], [176, 28], [184, 30],
                [148, 34], [156, 34], [164, 36], [172, 38], [180, 40], [188, 38],
                [164, 48], [172, 50], [180, 52], [188, 56], [196, 58],
                [186, 68], [194, 68], [202, 70], [192, 76], [200, 76],
              ].map(([cx, cy]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" />
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-gold-primary/12 py-4">
        <div className="mx-auto flex w-full max-w-[1680px] flex-col items-center justify-center gap-2 px-6 text-center text-[11px] text-sand/65 sm:flex-row sm:gap-4 sm:px-8 lg:px-10">
          <span>
            &copy; {CURRENT_YEAR} PT ZEFA KOMODITI NUSANTARA. {copy.rights}
          </span>
          <span className="hidden text-gold-muted sm:inline">|</span>
          <div className="flex items-center gap-4">
            <a href="#contact" className="transition-colors hover:text-gold-champagne">
              {copy.privacy}
            </a>
            <span className="text-gold-muted">|</span>
            <a href="#contact" className="transition-colors hover:text-gold-champagne">
              {copy.terms}
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default memo(Footer)
