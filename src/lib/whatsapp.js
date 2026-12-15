const DEFAULT_WHATSAPP = '+62895637479952'

export function normalizeWhatsappDigits(rawNumber) {
  const digitsOnly = String(rawNumber || DEFAULT_WHATSAPP).replace(/\D/g, '')
  if (!digitsOnly) return '62895637479952'
  if (digitsOnly.startsWith('0')) {
    return `62${digitsOnly.slice(1)}`
  }
  return digitsOnly
}

export function buildProductWhatsappUrl({ whatsappNumber, productName, lang = 'en' }) {
  const digits = normalizeWhatsappDigits(whatsappNumber)
  const safeName = String(productName || 'your commodities').trim()
  const message =
    lang === 'id'
      ? `Halo PT ZEFA KOMODITI NUSANTARA, saya tertarik dengan produk ${safeName}. Mohon informasi spesifikasi dan penawaran harganya.`
      : `Hello PT ZEFA KOMODITI NUSANTARA, I am interested in ${safeName}. Could you please share specifications and quotation details?`

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export function buildDirectWhatsappUrl(whatsappNumber) {
  const digits = normalizeWhatsappDigits(whatsappNumber)
  return `https://wa.me/${digits}`
}

export function buildInquiryReplyWhatsappUrl({
  whatsappNumber,
  senderName,
  company,
  commodity,
  lang = 'en',
}) {
  const digits = normalizeWhatsappDigits(whatsappNumber)
  const greetingName = senderName || company || ''
  const message =
    lang === 'id'
      ? `Halo ${greetingName}, terima kasih telah menghubungi PT ZEFA KOMODITI NUSANTARA mengenai permintaan penawaran untuk ${commodity}. Berikut kami tindak lanjuti kebutuhan Anda.`
      : `Hello ${greetingName}, thank you for contacting PT ZEFA KOMODITI NUSANTARA regarding your quotation request for ${commodity}. We would like to follow up on your inquiry.`

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
