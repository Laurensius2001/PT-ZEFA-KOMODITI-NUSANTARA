import {
  ensureSchemaAndSeed,
  getDbOrError,
  hashPassword,
  jsonResponse,
  requireAdminSession,
  verifyPassword,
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
    const currentPassword = String(body?.currentPassword || '')
    const newPassword = String(body?.newPassword || '')
    const confirmPassword = String(body?.confirmPassword || '')

    if (!currentPassword || !newPassword || !confirmPassword) {
      return jsonResponse({ error: 'All password fields are required.' }, 400)
    }

    if (newPassword.length < 8) {
      return jsonResponse({ error: 'New password must be at least 8 characters.' }, 400)
    }

    if (newPassword !== confirmPassword) {
      return jsonResponse({ error: 'New password and confirmation do not match.' }, 400)
    }

    if (currentPassword === newPassword) {
      return jsonResponse({ error: 'New password must be different from current password.' }, 400)
    }

    const userRow = await db
      .prepare('SELECT id, password_hash, password_salt FROM admin_users WHERE id = ?')
      .bind(auth.user.id)
      .first()

    if (!userRow) {
      return jsonResponse({ error: 'Admin account not found.' }, 404)
    }

    const valid = await verifyPassword(currentPassword, userRow.password_hash, userRow.password_salt)
    if (!valid) {
      return jsonResponse({ error: 'Current password is incorrect.' }, 401)
    }

    const { hash, salt } = await hashPassword(newPassword)
    await db
      .prepare('UPDATE admin_users SET password_hash = ?, password_salt = ? WHERE id = ?')
      .bind(hash, salt, userRow.id)
      .run()

    // Invalidate all other sessions except the current one for security
    await db
      .prepare('DELETE FROM admin_sessions WHERE user_id = ? AND token != ?')
      .bind(userRow.id, auth.token)
      .run()

    return jsonResponse({ ok: true })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to update password.' },
      500,
    )
  }
}
