import {
  deleteStoredImageByUrl,
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  persistProductImageIfDataUrl,
  requireAdminSession,
  serializeProduct,
  verifySameOrigin,
} from '../../../_lib/db.js'

export async function onRequestPut({ request, env, params }) {
  const originError = verifySameOrigin(request)
  if (originError) return originError

  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  const id = String(params?.id || '').trim()
  if (!id) return jsonResponse({ error: 'Invalid product ID.' }, 400)

  try {
    await ensureSchemaAndSeed(db, env)
    const auth = await requireAdminSession(request, db)
    if (auth.errorResponse) return auth.errorResponse

    const existing = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()
    if (!existing) {
      return jsonResponse({ error: 'Product not found.' }, 404)
    }

    const body = await request.json()
    const name = String(body?.name ?? existing.name).trim()
    if (!name) {
      return jsonResponse({ error: 'Product name is required.' }, 400)
    }

    let nextImageUrl = existing.image_url || ''
    if (typeof body?.image === 'string') {
      if (body.image.startsWith('data:image/')) {
        nextImageUrl = await persistProductImageIfDataUrl(db, body.image)
        if (existing.image_url && existing.image_url !== nextImageUrl) {
          await deleteStoredImageByUrl(db, existing.image_url)
        }
      } else {
        nextImageUrl = body.image
      }
    }

    const nowIso = new Date().toISOString()

    await db
      .prepare(
        `UPDATE products SET
          name = ?, short_name = ?,
          category_en = ?, category_id = ?,
          summary_en = ?, summary_id = ?,
          details_en = ?, details_id = ?,
          spec_form_en = ?, spec_form_id = ?,
          spec_application_en = ?, spec_application_id = ?,
          spec_handling_en = ?, spec_handling_id = ?,
          image_url = ?, image_mode = ?, active = ?, updated_at = ?
        WHERE id = ?`,
      )
      .bind(
        name,
        String(body?.shortName ?? existing.short_name).trim(),
        String(body?.categoryEn ?? existing.category_en).trim(),
        String(body?.categoryId ?? existing.category_id).trim(),
        String(body?.summaryEn ?? existing.summary_en).trim(),
        String(body?.summaryId ?? existing.summary_id).trim(),
        String(body?.detailsEn ?? existing.details_en).trim(),
        String(body?.detailsId ?? existing.details_id).trim(),
        String(body?.specFormEn ?? existing.spec_form_en).trim(),
        String(body?.specFormId ?? existing.spec_form_id).trim(),
        String(body?.specApplicationEn ?? existing.spec_application_en).trim(),
        String(body?.specApplicationId ?? existing.spec_application_id).trim(),
        String(body?.specHandlingEn ?? existing.spec_handling_en).trim(),
        String(body?.specHandlingId ?? existing.spec_handling_id).trim(),
        nextImageUrl,
        body?.imageMode === 'cover' ? 'cover' : 'contain',
        typeof body?.active === 'boolean' ? (body.active ? 1 : 0) : existing.active,
        nowIso,
        id,
      )
      .run()

    const updated = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()
    return jsonResponse({ product: serializeProduct(updated) })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to update product.' },
      400,
    )
  }
}

export async function onRequestDelete({ request, env, params }) {
  const originError = verifySameOrigin(request)
  if (originError) return originError

  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  const id = String(params?.id || '').trim()
  if (!id) return jsonResponse({ error: 'Invalid product ID.' }, 400)

  try {
    await ensureSchemaAndSeed(db, env)
    const auth = await requireAdminSession(request, db)
    if (auth.errorResponse) return auth.errorResponse

    const existing = await db.prepare('SELECT image_url FROM products WHERE id = ?').bind(id).first()
    if (!existing) {
      return jsonResponse({ error: 'Product not found.' }, 404)
    }

    await db.prepare('DELETE FROM products WHERE id = ?').bind(id).run()
    await deleteStoredImageByUrl(db, existing.image_url)

    return jsonResponse({ ok: true })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to delete product.' },
      500,
    )
  }
}
