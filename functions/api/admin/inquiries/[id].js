import {
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  requireAdminSession,
  serializeInquiry,
  verifySameOrigin,
} from '../../../_lib/db.js'

export async function onRequestPatch({ request, env, params }) {
  const originError = verifySameOrigin(request)
  if (originError) return originError

  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  const id = String(params?.id || '').trim()
  if (!id) return jsonResponse({ error: 'Invalid inquiry ID.' }, 400)

  try {
    await ensureSchemaAndSeed(db, env)
    const auth = await requireAdminSession(request, db)
    if (auth.errorResponse) return auth.errorResponse

    const body = await request.json()
    const nextStatus = body?.status === 'replied' ? 'replied' : 'new'

    await db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').bind(nextStatus, id).run()
    const updated = await db.prepare('SELECT * FROM inquiries WHERE id = ?').bind(id).first()
    if (!updated) {
      return jsonResponse({ error: 'Inquiry not found.' }, 404)
    }
    return jsonResponse({ inquiry: serializeInquiry(updated) })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to update inquiry.' },
      500,
    )
  }
}
