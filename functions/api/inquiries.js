import {
  ensureSchemaAndSeed,
  generateRandomHex,
  getDbOrError,
  jsonResponse,
  serializeInquiry,
  verifySameOrigin,
} from '../_lib/db.js'

export async function onRequestPost({ request, env }) {
  const originError = verifySameOrigin(request)
  if (originError) return originError

  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  try {
    await ensureSchemaAndSeed(db, env)
    const body = await request.json()

    const name = String(body?.name || '').trim()
    const company = String(body?.company || '').trim()
    const email = String(body?.email || '').trim()
    const whatsapp = String(body?.whatsapp || '').trim()
    const commodity = String(body?.commodity || '').trim()
    const volume = String(body?.volume || '').trim()
    const message = String(body?.message || '').trim()

    if (!name || !company || !email || !whatsapp || !message) {
      return jsonResponse(
        { error: 'Nama, perusahaan, email, nomor WhatsApp, dan pesan wajib diisi.' },
        400,
      )
    }

    const id = `inq-${generateRandomHex(6)}`
    const createdAt = new Date().toISOString()

    await db
      .prepare(
        `INSERT INTO inquiries (id, name, company, email, whatsapp, commodity, volume, message, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
      )
      .bind(
        id,
        name,
        company,
        email,
        whatsapp,
        commodity || 'General Inquiry',
        volume,
        message,
        createdAt,
      )
      .run()

    const inserted = await db.prepare('SELECT * FROM inquiries WHERE id = ?').bind(id).first()
    return jsonResponse({ inquiry: serializeInquiry(inserted) }, 201)
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Gagal menyimpan permintaan penawaran.' },
      500,
    )
  }
}
