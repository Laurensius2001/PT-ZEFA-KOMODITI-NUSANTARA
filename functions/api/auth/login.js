import {
  buildSessionCookie,
  createAdminSession,
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  verifyPassword,
} from '../../_lib/db.js'

export async function onRequestPost({ request, env }) {
  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  try {
    await ensureSchemaAndSeed(db, env)
    const body = await request.json()
    const email = String(body?.email || '').trim().toLowerCase()
    const password = String(body?.password || '')
    const rememberMe = body?.rememberMe !== false

    if (!email || !password) {
      return jsonResponse({ error: 'Email and password are required.' }, 400)
    }

    const userRow = await db
      .prepare('SELECT * FROM admin_users WHERE email = ?')
      .bind(email)
      .first()

    if (!userRow) {
      return jsonResponse({ error: 'Invalid credentials.' }, 401)
    }

    const valid = await verifyPassword(password, userRow.password_hash, userRow.password_salt)
    if (!valid) {
      return jsonResponse({ error: 'Invalid credentials.' }, 401)
    }

    // Prune expired sessions opportunistically
    await db
      .prepare('DELETE FROM admin_sessions WHERE expires_at <= ?')
      .bind(new Date().toISOString())
      .run()

    const { token } = await createAdminSession(db, userRow.id, rememberMe)
    const cookie = buildSessionCookie(token, request, rememberMe)

    return jsonResponse(
      {
        user: {
          id: userRow.id,
          email: userRow.email,
          displayName: userRow.display_name,
          role: userRow.role,
        },
      },
      200,
      { 'Set-Cookie': cookie },
    )
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Login failed.' },
      500,
    )
  }
}
