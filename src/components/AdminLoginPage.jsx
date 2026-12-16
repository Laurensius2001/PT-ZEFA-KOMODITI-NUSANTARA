import { useState } from 'react'
import logoImg from '../assets/logo.png'
import { ADMIN_I18N } from '../data/adminI18n'
import { ADMIN_DEMO_CREDENTIALS } from '../data/adminSeedData'
import { loginAdmin } from '../lib/apiClient'

function AdminLoginPage({
  lang = 'en',
  sessionNotice = '',
  onLoginSuccess,
  onBackHome,
  onPrepareDashboard,
}) {
  const copy = (ADMIN_I18N[lang] || ADMIN_I18N.en).login
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return
    setErrorMsg('')

    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail || !password) {
      setErrorMsg(copy.emptyError)
      return
    }

    setIsSubmitting(true)

    // Preload dashboard chunk while authenticating so there is zero flash on route switch
    const preloadPromise = Promise.resolve(onPrepareDashboard?.()).catch(() => {})
    const minFeedbackDelay = new Promise((resolve) => window.setTimeout(resolve, 420))

    try {
      const [authResult] = await Promise.all([
        loginAdmin({ email: normalizedEmail, password, rememberMe }),
        preloadPromise,
        minFeedbackDelay,
      ])
      onLoginSuccess?.({
        email: authResult.user.email,
        displayName: authResult.user.displayName,
        role: authResult.user.role,
        rememberMe,
      })
    } catch (err) {
      await Promise.all([preloadPromise, minFeedbackDelay])

      // Graceful local Vite dev fallback only when Cloudflare Functions are not running locally
      if (import.meta.env.DEV && err?.isUnavailable) {
        if (
          normalizedEmail === ADMIN_DEMO_CREDENTIALS.email &&
          password === ADMIN_DEMO_CREDENTIALS.password
        ) {
          onLoginSuccess?.({
            email: ADMIN_DEMO_CREDENTIALS.email,
            displayName: ADMIN_DEMO_CREDENTIALS.displayName,
            role: ADMIN_DEMO_CREDENTIALS.role,
            rememberMe,
          })
          return
        }
      }

      setIsSubmitting(false)
      if (err?.status === 429 || err?.status === 503 || err?.status === 403) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg(copy.invalidError)
      }
    }
  }

  const handleFillDemo = () => {
    setEmail(ADMIN_DEMO_CREDENTIALS.email)
    setPassword(ADMIN_DEMO_CREDENTIALS.password)
    setErrorMsg('')
  }

  return (
    <div className="zefa-admin-shell relative flex min-h-screen w-full flex-col justify-between overflow-x-clip px-5 py-8 sm:px-8 sm:py-10">
      {/* Subtle Ambient Gold Aura */}
      <div className="zefa-admin-login-glow pointer-events-none fixed inset-0" aria-hidden="true" />

      {/* Main Centered Login Card */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-[460px] flex-1 flex-col justify-center py-4">
        <div className="zefa-admin-panel rounded-2xl p-7 sm:p-10">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center">
            <img
              src={logoImg}
              alt="PT ZEFA KOMODITI NUSANTARA"
              width="440"
              height="325"
              className="zefa-logo-glow h-14 w-auto object-contain"
            />
            <div className="mt-5 flex items-center gap-3">
              <span className="h-px w-8 bg-gold-primary/40" aria-hidden="true" />
              <span className="text-[10.5px] font-medium tracking-[0.26em] text-gold-light uppercase">
                {copy.consoleTag}
              </span>
              <span className="h-px w-8 bg-gold-primary/40" aria-hidden="true" />
            </div>
            <h1 className="mt-3 font-serif text-3xl font-medium tracking-[0.01em] text-gold-champagne sm:text-[2.1rem]">
              {copy.title}
            </h1>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            {sessionNotice === 'idle' && !errorMsg ? (
              <div
                role="status"
                className="zefa-admin-subpanel flex items-start gap-2.5 rounded-xl border border-gold-primary/35 px-4 py-3 text-xs leading-relaxed text-gold-champagne"
              >
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-light"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
                  <path
                    d="M10 6v4.2l2.6 1.6"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{copy.idleExpiredNotice}</span>
              </div>
            ) : null}

            {errorMsg ? (
              <div
                role="alert"
                className="zefa-admin-alert-error rounded-xl px-4 py-3 text-xs leading-relaxed"
              >
                {errorMsg}
              </div>
            ) : null}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
              >
                {copy.emailLabel}
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                required
                disabled={isSubmitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={copy.emailPlaceholder}
                className="zefa-admin-input mt-2 w-full rounded-xl px-4 py-3 text-sm disabled:opacity-70"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-medium tracking-[0.16em] text-gold-antique uppercase"
              >
                {copy.passwordLabel}
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={copy.passwordPlaceholder}
                  className="zefa-admin-input w-full rounded-xl py-3 pr-11 pl-4 text-sm disabled:opacity-70"
                />
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer p-1 text-sand/70 transition-colors hover:text-gold-champagne disabled:opacity-50"
                  aria-label={showPassword ? copy.hidePassword : copy.showPassword}
                >
                  {showPassword ? (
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

            <div className="flex items-center justify-between pt-0.5 text-xs text-sand/80">
              <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  disabled={isSubmitting}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#cfa55c]"
                />
                <span>{copy.rememberMe}</span>
              </label>
              <span className="text-[11px] text-gold-antique">{copy.internalOnly}</span>
            </div>

            <div className="space-y-3 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="zefa-btn-gold flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold tracking-[0.03em] disabled:cursor-not-allowed disabled:opacity-80"
              >
                {isSubmitting ? (
                  <>
                    <span className="zefa-btn-spinner" aria-hidden="true" />
                    <span>{copy.submitting}</span>
                  </>
                ) : (
                  <>
                    <span>{copy.submit}</span>
                    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path
                        d="M3.5 8h9m0 0L9 4.5M12.5 8L9 11.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={onBackHome}
                className="zefa-admin-ghost-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-medium tracking-[0.03em] disabled:opacity-60"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M12.5 8h-9m0 0L7 4.5M3.5 8L7 11.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{copy.backToWebsite}</span>
              </button>
            </div>
          </form>

          {/* Local Dev Preview Helper Box (Hidden in Production) */}
          {import.meta.env.DEV ? (
            <div className="zefa-admin-subpanel mt-7 rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10.5px] font-semibold tracking-[0.16em] text-gold-light uppercase">
                  {copy.previewMode}
                </span>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleFillDemo}
                  className="cursor-pointer text-[11px] font-medium text-gold-champagne underline underline-offset-4 transition-opacity hover:opacity-80 disabled:opacity-50"
                >
                  {copy.autoFill}
                </button>
              </div>
              <div className="mt-2 space-y-1 text-[11.5px] text-sand/85">
                <p>
                  {copy.emailHint}: <code className="text-cream">{ADMIN_DEMO_CREDENTIALS.email}</code>
                </p>
                <p>
                  {copy.passwordHint}:{' '}
                  <code className="text-cream">{ADMIN_DEMO_CREDENTIALS.password}</code>
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 mx-auto mt-4 w-full max-w-[1280px] text-center text-[11px] text-sand/60">
        {copy.footer}
      </footer>
    </div>
  )
}

export default AdminLoginPage
