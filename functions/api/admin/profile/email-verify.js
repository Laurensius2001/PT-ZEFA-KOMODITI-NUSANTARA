import {
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  requireAdminSession,
  verifyPassword,
  verifySameOrigin,
} from '../../../_lib/db.js'

const MAX_OTP_ATTEMPTS = 5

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
    const code = String(body?.code || '').replace(/\D/g, '').trim()

    if (code.length !== 6) {
      return jsonResponse({ error: 'Please enter the 6-digit verification code.' }, 400)
    }

    const tokenRow = await db
      .prepare('SELECT * FROM email_change_tokens WHERE user_id = ?')
      .bind(auth.user.id)
      .first()

    if (!tokenRow) {
      return jsonResponse({ error: 'No pending email verification request found.' }, 400)
    }

    if (new Date(tokenRow.expires_at).getTime() <= Date.now()) {
      await db.prepare('DELETE FROM email_change_tokens WHERE user_id = ?').bind(auth.user.id).run()
      return jsonResponse({ error: 'Verification code has expired. Please request a new code.' }, 400)
    }

    const valid = await verifyPassword(code, tokenRow.code_hash, tokenRow.code_salt)
    if (!valid) {
      const nextAttempts = Number(tokenRow.attempts || 0) + 1
      if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        await db.prepare('DELETE FROM email_change_tokens WHERE user_id = ?').bind(auth.user.id).run()
        return jsonResponse(
          { error: 'Too many invalid attempts. Please request a new verification code.' },
          429,
        )
      }
      await db
        .prepare('UPDATE email_change_tokens SET attempts = ? WHERE user_id = ?')
        .bind(nextAttempts, auth.user.id)
        .run()
      return jsonResponse({ error: 'Invalid verification code. Please check your email.' }, 400)
    }

    await db
      .prepare('UPDATE admin_users SET email = ? WHERE id = ?')
      .bind(tokenRow.new_email, auth.user.id)
      .run()

    await db.prepare('DELETE FROM email_change_tokens WHERE user_id = ?').bind(auth.user.id).run()

    const updatedUser = await db
      .prepare('SELECT id, email, display_name, role FROM admin_users WHERE id = ?')
      .bind(auth.user.id)
      .first()

    return jsonResponse({
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        displayName: updatedUser.display_name,
        role: updatedUser.role,
      },
    })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to verify email.' },
      500,
    )
  }
}
