import {
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  requireAdminSession,
  serializeInquiry,
  serializeProduct,
  serializeSettings,
} from '../../_lib/db.js'

export async function onRequestGet({ request, env }) {
  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  try {
    await ensureSchemaAndSeed(db, env)
    const auth = await requireAdminSession(request, db)
    if (auth.errorResponse) return auth.errorResponse

    const [productsRes, settingsRow, inquiriesRes] = await Promise.all([
      db.prepare('SELECT * FROM products ORDER BY sort_order ASC, rowid ASC').all(),
      db.prepare('SELECT * FROM site_settings WHERE id = 1').first(),
      db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all(),
    ])

    return jsonResponse({
      user: auth.user,
      products: (productsRes.results || []).map(serializeProduct),
      settings: serializeSettings(settingsRow),
      inquiries: (inquiriesRes.results || []).map(serializeInquiry),
    })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to load admin data.' },
      500,
    )
  }
}
