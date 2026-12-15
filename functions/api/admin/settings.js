import {
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  requireAdminSession,
  serializeSettings,
  verifySameOrigin,
} from '../../_lib/db.js'

export async function onRequestPut({ request, env }) {
  const originError = verifySameOrigin(request)
  if (originError) return originError

  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  try {
    await ensureSchemaAndSeed(db, env)
    const auth = await requireAdminSession(request, db)
    if (auth.errorResponse) return auth.errorResponse

    const body = await request.json()
    const existing = await db.prepare('SELECT * FROM site_settings WHERE id = 1').first()
    const nowIso = new Date().toISOString()

    const whatsappValue = String(
      body?.whatsapp ?? body?.phone ?? existing?.whatsapp ?? existing?.phone ?? '+62895637479952',
    ).trim()

    await db
      .prepare(
        `UPDATE site_settings SET
          company_name = ?, phone = ?, whatsapp = ?, email = ?,
          address_en = ?, address_id = ?, business_hours = ?, updated_at = ?
        WHERE id = 1`,
      )
      .bind(
        String(body?.companyName ?? existing?.company_name ?? 'PT ZEFA KOMODITI NUSANTARA').trim(),
        whatsappValue,
        whatsappValue,
        String(body?.email ?? existing?.email ?? '').trim(),
        String(body?.addressEn ?? existing?.address_en ?? 'Depok, West Java, Indonesia').trim(),
        String(body?.addressId ?? existing?.address_id ?? 'Depok, Jawa Barat, Indonesia').trim(),
        String(
          body?.businessHours ?? existing?.business_hours ?? 'Senin - Jumat, 08:30 - 17:00 WIB',
        ).trim(),
        nowIso,
      )
      .run()

    const updated = await db.prepare('SELECT * FROM site_settings WHERE id = 1').first()
    return jsonResponse({ settings: serializeSettings(updated) })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to save settings.' },
      500,
    )
  }
}
