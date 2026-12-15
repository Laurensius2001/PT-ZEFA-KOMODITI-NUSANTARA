import {
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  serializeProduct,
  serializeSettings,
} from '../_lib/db.js'

export async function onRequestGet({ env }) {
  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  try {
    await ensureSchemaAndSeed(db, env)

    const [productsResult, settingsRow] = await Promise.all([
      db
        .prepare('SELECT * FROM products WHERE active = 1 ORDER BY sort_order ASC, rowid ASC')
        .all(),
      db.prepare('SELECT * FROM site_settings WHERE id = 1').first(),
    ])

    const products = (productsResult.results || []).map(serializeProduct)
    const settings = serializeSettings(settingsRow)

    return jsonResponse(
      { products, settings },
      200,
      { 'Cache-Control': 'no-store, max-age=0' },
    )
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Gagal memuat data publik.' },
      500,
    )
  }
}
