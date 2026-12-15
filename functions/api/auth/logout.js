import {
  buildClearSessionCookie,
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  parseCookie,
  verifySameOrigin,
} from '../../_lib/db.js'

export async function onRequestPost({ request, env }) {
  const originError = verifySameOrigin(request)
  if (originError) return originError

  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  try {
    await ensureSchemaAndSeed(db, env)
    const token = parseCookie(request, 'zefa_session')
    if (token) {
      await db.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(token).run()
    }
    return jsonResponse({ ok: true }, 200, {
      'Set-Cookie': buildClearSessionCookie(request),
    })
  } catch {
    return jsonResponse({ ok: true }, 200, {
      'Set-Cookie': buildClearSessionCookie(request),
    })
  }
}
