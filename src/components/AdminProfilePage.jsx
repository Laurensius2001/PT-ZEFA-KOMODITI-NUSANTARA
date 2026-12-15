import { useState } from 'react'
import { ADMIN_I18N } from '../data/adminI18n'
import {
  requestAdminEmailChange,
  updateAdminPassword,
  verifyAdminEmailChange,
} from '../lib/apiClient'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function PasswordField({ id, label, value, onChange, placeholder, disabled = false }) {
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
      >
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="zefa-admin-input w-full rounded-xl py-3 pr-11 pl-4 text-sm disabled:opacity-65"
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible((prev) => !prev)}
          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer p-1 text-sand/70 transition-colors hover:text-gold-champagne disabled:opacity-45"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? (
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3 3l14 14M8.5 8.6A2.5 2.5 0 0 0 11.4 11.5M5.3 5.5C3.5 6.8 2.4 8.5 2 10c1.3 3.4 4.4 5.5 8 5.5 1.4 0 2.7-.3 3.9-.9M8.4 4.7c.5-.1 1-.2 1.6-.2 3.6 0 6.7 2.1 8 5.5-.4 1-.9 1.9-1.7 2.7"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M2 10c1.3-3.4 4.4-5.5 8-5.5s6.7 2.1 8 5.5c-1.3 3.4-4.4 5.5-8 5.5S3.3 13.4 2 10Z"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}

function AdminProfilePage({
  lang = 'en',
  session,
  onSessionUpdate,
  onNotify,
  onUnauthorized,
}) {
  const t = ADMIN_I18N[lang] || ADMIN_I18N.en
  const p = t.profile

  // Email change + OTP state
  const [newEmail, setNewEmail] = useState('')
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('')
  const [pendingEmail, setPendingEmail] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [devSimulatedOtp, setDevSimulatedOtp] = useState('')
  const [emailError, setEmailError] = useState('')
  const [sendingCode, setSendingCode] = useState(false)
  const [verifyingCode, setVerifyingCode] = useState(false)

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [updatingPassword, setUpdatingPassword] = useState(false)

  const currentEmail = session?.email || 'admin@zefakomoditi.com'

  const handleRequestEmailOtp = async (event) => {
    event?.preventDefault()
    if (sendingCode) return
    setEmailError('')

    const normalizedEmail = newEmail.trim().toLowerCase()
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setEmailError(p.errEmailInvalid)
      return
    }
    if (normalizedEmail === currentEmail.toLowerCase()) {
      setEmailError(p.errEmailSame)
      return
    }
    if (!emailCurrentPassword) {
      setEmailError(p.errCurrentPassRequired)
      return
    }

    setSendingCode(true)
    try {
      const res = await requestAdminEmailChange({
        newEmail: normalizedEmail,
        currentPassword: emailCurrentPassword,
      })
      setPendingEmail(res?.pendingEmail || normalizedEmail)
      setOtpCode('')
      setDevSimulatedOtp(res?.devSimulatedCode || '')
      onNotify?.(t.toasts.emailCodeSent(normalizedEmail), 'success')
    } catch (err) {
      if (err?.status === 401 && err?.message?.toLowerCase().includes('session')) {
        onUnauthorized?.()
        return
      }
      const msg = err?.message || 'Failed to send verification code.'
      setEmailError(msg)
      onNotify?.(msg, 'error')
    } finally {
      setSendingCode(false)
    }
  }

  const handleVerifyEmailOtp = async (event) => {
    event.preventDefault()
    if (verifyingCode) return
    setEmailError('')

    const cleaned = otpCode.replace(/\D/g, '')
    if (cleaned.length !== 6) {
      setEmailError(p.errOtpLength)
      return
    }

    setVerifyingCode(true)
    try {
      const res = await verifyAdminEmailChange({ code: cleaned })
      if (res?.user) {
        onSessionUpdate?.(res.user)
      }
      setPendingEmail('')
      setNewEmail('')
      setEmailCurrentPassword('')
      setOtpCode('')
      setDevSimulatedOtp('')
      onNotify?.(t.toasts.emailUpdated, 'success')
    } catch (err) {
      if (err?.status === 401) {
        onUnauthorized?.()
        return
      }
      const msg = err?.message || 'Verification failed.'
      setEmailError(msg)
      onNotify?.(msg, 'error')
    } finally {
      setVerifyingCode(false)
    }
  }

  const handleUpdatePassword = async (event) => {
    event.preventDefault()
    if (updatingPassword) return
    setPasswordError('')

    if (!currentPassword) {
      setPasswordError(p.errCurrentPassRequired)
      return
    }
    if (newPassword.length < 8) {
      setPasswordError(p.errPasswordMin)
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(p.errPasswordMismatch)
      return
    }
    if (newPassword === currentPassword) {
      setPasswordError(p.errPasswordSame)
      return
    }

    setUpdatingPassword(true)
    try {
      await updateAdminPassword({ currentPassword, newPassword, confirmPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      onNotify?.(t.toasts.passwordUpdated, 'success')
    } catch (err) {
      if (err?.status === 401 && err?.message?.toLowerCase().includes('session')) {
        onUnauthorized?.()
        return
      }
      const msg = err?.message || 'Failed to update password.'
      setPasswordError(msg)
      onNotify?.(msg, 'error')
    } finally {
      setUpdatingPassword(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <section className="zefa-admin-panel flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gold-primary/40 bg-gold-primary/15 font-serif text-xl font-semibold text-gold-champagne">
            AZ
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-medium tracking-[0.22em] text-gold-antique uppercase">
              {p.eyebrow}
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-medium text-gold-champagne sm:text-3xl">
              {p.title}
            </h2>
            <p className="mt-1 text-xs text-sand/80">{p.subtitle}</p>
          </div>
        </div>

        <div className="zefa-admin-subpanel rounded-xl px-4 py-3 text-xs">
          <p className="text-[10px] tracking-[0.16em] text-gold-antique uppercase">
            {p.activeAccount}
          </p>
          <p className="mt-1 font-medium text-cream">{currentEmail}</p>
        </div>
      </section>

      {/* Two-Column Security Forms */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Card 1: Change Email with OTP */}
        <section className="zefa-admin-panel rounded-2xl p-6 sm:p-7">
          <div>
            <h3 className="font-serif text-2xl font-medium text-gold-champagne">
              {p.emailCardTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-sand/80">{p.emailCardDesc}</p>
          </div>

          {emailError ? (
            <div
              role="alert"
              className="zefa-admin-alert-error mt-5 rounded-xl px-4 py-3 text-xs leading-relaxed"
            >
              {emailError}
            </div>
          ) : null}

          {!pendingEmail ? (
            <form onSubmit={handleRequestEmailOtp} className="mt-6 space-y-5" noValidate>
              <div>
                <label className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase">
                  {p.currentEmailLabel}
                </label>
                <input
                  type="email"
                  value={currentEmail}
                  disabled
                  className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm opacity-65"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-new-email"
                  className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
                >
                  {p.newEmailLabel}
                </label>
                <input
                  id="profile-new-email"
                  type="email"
                  required
                  disabled={sendingCode}
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder={p.newEmailPlaceholder}
                  className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm disabled:opacity-65"
                />
              </div>

              <PasswordField
                id="profile-email-current-pass"
                label={p.confirmPassForEmail}
                value={emailCurrentPassword}
                onChange={setEmailCurrentPassword}
                placeholder={p.currentPasswordPlaceholder}
                disabled={sendingCode}
              />

              <div className="flex justify-end border-t border-gold-primary/14 pt-5">
                <button
                  type="submit"
                  disabled={sendingCode}
                  className="zefa-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-xs font-semibold tracking-[0.04em] disabled:opacity-75"
                >
                  {sendingCode ? <span className="zefa-btn-spinner" aria-hidden="true" /> : null}
                  <span>{sendingCode ? p.sendingCode : p.sendCodeBtn}</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyEmailOtp} className="mt-6 space-y-5" noValidate>
              <div className="zefa-admin-subpanel rounded-xl p-4 text-xs leading-relaxed text-sand/90">
                {p.otpSentNotice(pendingEmail)}
              </div>

              {devSimulatedOtp ? (
                <div className="zefa-admin-subpanel rounded-xl border-gold-light/40 p-3.5 text-xs font-medium text-gold-champagne">
                  {p.devOtpBanner(devSimulatedOtp)}
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="profile-otp-code"
                  className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
                >
                  {p.otpInputLabel}
                </label>
                <input
                  id="profile-otp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  disabled={verifyingCode}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder={p.otpPlaceholder}
                  className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3.5 text-center font-mono text-lg tracking-[0.45em] disabled:opacity-65"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gold-primary/14 pt-5">
                <div className="flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    disabled={sendingCode || verifyingCode}
                    onClick={() => {
                      setPendingEmail('')
                      setOtpCode('')
                      setDevSimulatedOtp('')
                      setEmailError('')
                    }}
                    className="cursor-pointer text-sand/80 underline underline-offset-4 hover:text-gold-champagne"
                  >
                    {p.cancelOtp}
                  </button>
                  <button
                    type="button"
                    disabled={sendingCode || verifyingCode}
                    onClick={handleRequestEmailOtp}
                    className="cursor-pointer text-gold-light underline underline-offset-4 hover:text-gold-champagne"
                  >
                    {p.resendOtp}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={verifyingCode}
                  className="zefa-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-xs font-semibold tracking-[0.04em] disabled:opacity-75"
                >
                  {verifyingCode ? <span className="zefa-btn-spinner" aria-hidden="true" /> : null}
                  <span>{verifyingCode ? p.verifying : p.verifyEmailBtn}</span>
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Card 2: Change Password */}
        <section className="zefa-admin-panel rounded-2xl p-6 sm:p-7">
          <div>
            <h3 className="font-serif text-2xl font-medium text-gold-champagne">
              {p.passwordCardTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-sand/80">{p.passwordCardDesc}</p>
          </div>

          {passwordError ? (
            <div
              role="alert"
              className="zefa-admin-alert-error mt-5 rounded-xl px-4 py-3 text-xs leading-relaxed"
            >
              {passwordError}
            </div>
          ) : null}

          <form onSubmit={handleUpdatePassword} className="mt-6 space-y-5" noValidate>
            <PasswordField
              id="profile-current-password"
              label={p.currentPasswordLabel}
              value={currentPassword}
              onChange={setCurrentPassword}
              placeholder={p.currentPasswordPlaceholder}
              disabled={updatingPassword}
            />

            <PasswordField
              id="profile-new-password"
              label={p.newPasswordLabel}
              value={newPassword}
              onChange={setNewPassword}
              placeholder={p.newPasswordPlaceholder}
              disabled={updatingPassword}
            />

            <PasswordField
              id="profile-confirm-password"
              label={p.confirmPasswordLabel}
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder={p.confirmPasswordPlaceholder}
              disabled={updatingPassword}
            />

            <div className="flex justify-end border-t border-gold-primary/14 pt-5">
              <button
                type="submit"
                disabled={updatingPassword}
                className="zefa-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-xs font-semibold tracking-[0.04em] disabled:opacity-75"
              >
                {updatingPassword ? (
                  <span className="zefa-btn-spinner" aria-hidden="true" />
                ) : null}
                <span>{updatingPassword ? p.updatingPassword : p.updatePasswordBtn}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}

export default AdminProfilePage
