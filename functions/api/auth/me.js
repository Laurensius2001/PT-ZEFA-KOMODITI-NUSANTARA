import {
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  requireAdminSession,
} from '../../_lib/db.js'

export async function onRequestGet({ request, env }) {
  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  try {
    await ensureSchemaAndSeed(db, env)
    const auth = await requireAdminSession(request, db, env)
    if (auth.errorResponse) return auth.errorResponse
    return jsonResponse({ user: auth.user }, 200)
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Session check failed.' },
      500,
    )
  }
}
