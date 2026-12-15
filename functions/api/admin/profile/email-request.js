import {
  ensureSchemaAndSeed,
  generateSixDigitOtp,
  getDbOrError,
  hashPassword,
  jsonResponse,
  requireAdminSession,
  sendVerificationEmail,
  verifyPassword,
  verifySameOrigin,
} from '../../../_lib/db.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const OTP_TTL_MS = 10 * 60 * 1000 // 10 minutes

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
    const newEmail = String(body?.newEmail || '').trim().toLowerCase()
    const currentPassword = String(body?.currentPassword || '')

    if (!newEmail || !EMAIL_REGEX.test(newEmail)) {
      return jsonResponse({ error: 'Please enter a valid new email address.' }, 400)
    }

    if (!currentPassword) {
      return jsonResponse({ error: 'Current password is required to change email.' }, 400)
    }

    const userRow = await db
      .prepare('SELECT id, email, display_name, password_hash, password_salt FROM admin_users WHERE id = ?')
      .bind(auth.user.id)
      .first()

    if (!userRow) {
      return jsonResponse({ error: 'Admin account not found.' }, 404)
    }

    if (newEmail === userRow.email) {
      return jsonResponse({ error: 'New email must be different from your current email.' }, 400)
    }

    const valid = await verifyPassword(currentPassword, userRow.password_hash, userRow.password_salt)
    if (!valid) {
      return jsonResponse({ error: 'Current password is incorrect.' }, 401)
    }

    const duplicate = await db
      .prepare('SELECT id FROM admin_users WHERE email = ? AND id != ?')
      .bind(newEmail, userRow.id)
      .first()
    if (duplicate) {
      return jsonResponse({ error: 'That email address is already in use.' }, 409)
    }

    const code = generateSixDigitOtp()
    const { hash, salt } = await hashPassword(code)
    const now = Date.now()
    const expiresAt = new Date(now + OTP_TTL_MS).toISOString()

    // Send real email first; only persist token if dispatch succeeds
    await sendVerificationEmail(env, {
      toEmail: newEmail,
      code,
      displayName: userRow.display_name,
    })

    await db
      .prepare(
        `INSERT OR REPLACE INTO email_change_tokens (
          user_id, new_email, code_hash, code_salt, attempts, expires_at, created_at
        ) VALUES (?, ?, ?, ?, 0, ?, ?)`,
      )
      .bind(userRow.id, newEmail, hash, salt, expiresAt, new Date(now).toISOString())
      .run()

    return jsonResponse({ ok: true, pendingEmail: newEmail, expiresInMinutes: 10 })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to send verification code.' },
      500,
    )
  }
}
