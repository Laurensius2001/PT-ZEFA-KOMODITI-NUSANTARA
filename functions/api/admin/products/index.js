import {
  ensureSchemaAndSeed,
  generateRandomHex,
  getDbOrError,
  jsonResponse,
  persistProductImageIfDataUrl,
  requireAdminSession,
  serializeProduct,
  verifySameOrigin,
} from '../../../_lib/db.js'

export async function onRequestPost({ request, env }) {
  const originError = verifySameOrigin(request)
  if (originError) return originError

  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  try {
    await ensureSchemaAndSeed(db, env)
    const auth = await requireAdminSession(request, db)
    if (auth.errorResponse) return auth.errorResponse

    const body = await request.json()
    const name = String(body?.name || '').trim()
    if (!name) {
      return jsonResponse({ error: 'Product name is required.' }, 400)
    }

    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32)
    const id = `${slugBase || 'product'}-${generateRandomHex(3)}`

    const maxOrderRow = await db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM products')
      .first()
    const sortOrder = Number(maxOrderRow?.max_order ?? -1) + 1

    const storedImageUrl = await persistProductImageIfDataUrl(db, body?.image || '')
    const nowIso = new Date().toISOString()

    await db
      .prepare(
        `INSERT INTO products (
          id, sort_order, name, short_name,
          category_en, category_id, summary_en, summary_id,
          details_en, details_id,
          spec_form_en, spec_form_id,
          spec_application_en, spec_application_id,
          spec_handling_en, spec_handling_id,
          image_url, image_mode, active, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        sortOrder,
        name,
        String(body?.shortName || name).trim(),
        String(body?.categoryEn || body?.categoryId || '').trim(),
        String(body?.categoryId || body?.categoryEn || '').trim(),
        String(body?.summaryEn || body?.summaryId || '').trim(),
        String(body?.summaryId || body?.summaryEn || '').trim(),
        String(body?.detailsEn || body?.detailsId || '').trim(),
        String(body?.detailsId || body?.detailsEn || '').trim(),
        String(body?.specFormEn || body?.specFormId || '').trim(),
        String(body?.specFormId || body?.specFormEn || '').trim(),
        String(body?.specApplicationEn || body?.specApplicationId || '').trim(),
        String(body?.specApplicationId || body?.specApplicationEn || '').trim(),
        String(body?.specHandlingEn || body?.specHandlingId || '').trim(),
        String(body?.specHandlingId || body?.specHandlingEn || '').trim(),
        storedImageUrl,
        body?.imageMode === 'cover' ? 'cover' : 'contain',
        body?.active === false ? 0 : 1,
        nowIso,
      )
      .run()

    const created = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()
    return jsonResponse({ product: serializeProduct(created) }, 201)
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to create product.' },
      400,
    )
  }
}
