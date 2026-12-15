import {
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  requireAdminSession,
  verifySameOrigin,
} from '../../../_lib/db.js'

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
    const orderedIds = Array.isArray(body?.orderedIds) ? body.orderedIds : null
    if (!orderedIds || orderedIds.length === 0) {
      return jsonResponse({ error: 'orderedIds array is required.' }, 400)
    }

    const stmt = db.prepare('UPDATE products SET sort_order = ? WHERE id = ?')
    await db.batch(orderedIds.map((id, idx) => stmt.bind(idx, String(id))))

    return jsonResponse({ ok: true })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to reorder products.' },
      500,
    )
  }
}
