const SESSION_COOKIE_NAME = 'zefa_session'
const SESSION_TTL_SHORT_MS = 24 * 60 * 60 * 1000 // 1 day
const SESSION_TTL_LONG_MS = 14 * 24 * 60 * 60 * 1000 // 14 days
const DEFAULT_SESSION_IDLE_MINUTES = 30
const SESSION_ACTIVITY_TOUCH_MS = 60 * 1000 // Update D1 last_activity_at at most once per minute
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024 // 2 MB
const LOGIN_MAX_ATTEMPTS = 5
const LOGIN_WINDOW_MS = 15 * 60 * 1000 // 15 minutes

function getSessionIdleTimeoutMs(env) {
  const raw = Number(env?.SESSION_IDLE_MINUTES)
  const minutes = Number.isFinite(raw) && raw >= 5 ? raw : DEFAULT_SESSION_IDLE_MINUTES
  return minutes * 60 * 1000
}

const DEFAULT_PRODUCTS_SEED = [
  {
    id: 'pke',
    sort_order: 0,
    name: 'Palm Kernel Expeller / Palm Kernel Meal (PKM)',
    short_name: 'Palm Kernel Expeller (PKM)',
    category_en: 'Agricultural Feed Material',
    category_id: 'Bahan Baku Pakan Ternak',
    summary_en:
      'Coarse, granular brown meal derived from mechanically pressed palm kernels, valued for consistent fiber and protein content in livestock nutrition.',
    summary_id:
      'Bungkil inti sawit bertekstur kasar dan berbutir cokelat dari ekstraksi mekanis inti sawit, bernilai tinggi untuk formulasi pakan ternak.',
    details_en:
      'Hand-checked for uniform dark-brown granular texture and low foreign matter, prepared in export-ready woven sacks or bulk shipment formats.',
    details_id:
      'Diperiksa secara menyeluruh untuk menjaga keseragaman butiran cokelat dan kebersihan material dalam karung ekspor maupun curah.',
    spec_form_en: 'Coarse brown granular meal',
    spec_form_id: 'Butiran cokelat kasar (PKM)',
    spec_application_en: 'Animal feed & livestock formulation',
    spec_application_id: 'Formulasi pakan ternak & nutrisi hewan',
    spec_handling_en: 'Export sacks & bulk container',
    spec_handling_id: 'Karung ekspor & kontainer curah',
    image_url: 'builtin:pke',
    image_mode: 'cover',
    active: 1,
  },
  {
    id: 'greenbeans',
    sort_order: 1,
    name: 'Greenbeans',
    short_name: 'Greenbeans',
    category_en: 'Raw Specialty Coffee',
    category_id: 'Biji Kopi Hijau Mentah',
    summary_en:
      'Unroasted Indonesian green coffee beans selected for clean bean density, balanced moisture, and dependable roasting profiles.',
    summary_id:
      'Biji kopi hijau Indonesia belum disangrai yang diseleksi untuk kepadatan biji, kadar air seimbang, dan karakter sangrai yang konsisten.',
    details_en:
      'Carefully sorted and packed in breathable natural sacks to preserve aroma integrity throughout sea and air transit.',
    details_id:
      'Disortir dengan cermat dan dikemas dalam karung goni berpori untuk menjaga kualitas aroma selama pengiriman laut maupun udara.',
    spec_form_en: 'Raw unroasted green coffee beans',
    spec_form_id: 'Biji kopi hijau mentah pilihan',
    spec_application_en: 'Commercial & specialty roasteries',
    spec_application_id: 'Roastery komersial & spesialti',
    spec_handling_en: 'Natural burlap export sacks',
    spec_handling_id: 'Karung goni standar ekspor',
    image_url: 'builtin:greenbeans',
    image_mode: 'contain',
    active: 1,
  },
  {
    id: 'agarwood',
    sort_order: 2,
    name: 'Agarwood',
    short_name: 'Agarwood',
    category_en: 'Aromatic Resinous Wood',
    category_id: 'Kayu Gaharu Beresin',
    summary_en:
      'Resin-rich dark brown Indonesian agarwood chunks prized for warm woody fragrance and natural resin veining.',
    summary_id:
      'Potongan kayu gaharu Indonesia berwarna cokelat gelap kaya resin alami dengan karakter aroma kayu hangat yang khas.',
    details_en:
      'Graded visually by resin saturation and heartwood character to serve perfumery, incense artisans, and high-value fragrance distillers.',
    details_id:
      'Diklasifikasikan secara visual berdasarkan kepadatan resin untuk kebutuhan parfum, dupa premium, dan penyulingan oud.',
    spec_form_en: 'Resinous dark heartwood chunks',
    spec_form_id: 'Potongan kayu gaharu gelap beresin',
    spec_application_en: 'Oud distillation, incense & perfumery',
    spec_application_id: 'Penyulingan oud, dupa & wewangian',
    spec_handling_en: 'Graded moisture-controlled lots',
    spec_handling_id: 'Lot terseleksi terkendali kelembapan',
    image_url: 'builtin:agarwood',
    image_mode: 'contain',
    active: 1,
  },
  {
    id: 'charcoal',
    sort_order: 3,
    name: 'Coconut Shell Charcoal',
    short_name: 'Coconut Shell Charcoal',
    category_en: 'High-Carbon Biomass',
    category_id: 'Biomassa Karbon Tinggi',
    summary_en:
      'Dense, clean-burning charcoal carbonized from mature Indonesian coconut shells with high fixed carbon and low ash residue.',
    summary_id:
      'Arang tempurung kelapa tua Indonesia berdensitas tinggi dengan kadar karbon tinggi, pembakaran bersih, dan residu abu rendah.',
    details_en:
      'Screened to minimize fines and dust, engineered for industrial activated carbon feedstock, metallurgy, and high-heat culinary fuel.',
    details_id:
      'Diayak untuk meminimalkan serpihan halus, ideal sebagai bahan baku karbon aktif industri, metalurgi, dan bahan bakar panas tinggi.',
    spec_form_en: 'Dense black carbonized shell chunks',
    spec_form_id: 'Pecahan arang tempurung hitam padat',
    spec_application_en: 'Activated carbon & industrial fuel',
    spec_application_id: 'Bahan karbon aktif & bahan bakar industri',
    spec_handling_en: 'Screened bulk & woven bags',
    spec_handling_id: 'Curah terayak & karung ekspor',
    image_url: 'builtin:charcoal',
    image_mode: 'contain',
    active: 1,
  },
  {
    id: 'briket',
    sort_order: 4,
    name: 'Briket',
    short_name: 'Briket',
    category_en: 'Precision Fuel Briquettes',
    category_id: 'Briket Kubus Presisi',
    summary_en:
      'Uniform square-cube coconut charcoal briquettes crafted for steady heat output, extended burn duration, and clean ash performance.',
    summary_id:
      'Briket kubus presisi berbahan arang tempurung kelapa yang dirancang untuk panas stabil, durasi nyala panjang, dan abu minimal.',
    details_en:
      'Pressed for structural consistency and low smoke emission, packaged to specification for shisha, hospitality, and retail export buyers.',
    details_id:
      'Dicetak padat dengan emisi asap rendah, siap dikemas sesuai spesifikasi pembeli ekspor shisha, kuliner, maupun ritel.',
    spec_form_en: 'Precision square cube briquettes',
    spec_form_id: 'Briket kubus padat seragam',
    spec_application_en: 'Shisha, BBQ & clean-burn fuel',
    spec_application_id: 'Shisha, BBQ & bahan bakar bersih',
    spec_handling_en: 'Export cartons & private packing',
    spec_handling_id: 'Karton ekspor & kemasan kustom',
    image_url: 'builtin:briket',
    image_mode: 'contain',
    active: 1,
  },
]

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    display_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Super Admin',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    last_activity_at TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sort_order INTEGER NOT NULL DEFAULT 0,
    name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    category_en TEXT NOT NULL,
    category_id TEXT NOT NULL,
    summary_en TEXT NOT NULL,
    summary_id TEXT NOT NULL,
    details_en TEXT NOT NULL DEFAULT '',
    details_id TEXT NOT NULL DEFAULT '',
    spec_form_en TEXT NOT NULL DEFAULT '',
    spec_form_id TEXT NOT NULL DEFAULT '',
    spec_application_en TEXT NOT NULL DEFAULT '',
    spec_application_id TEXT NOT NULL DEFAULT '',
    spec_handling_en TEXT NOT NULL DEFAULT '',
    spec_handling_id TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL DEFAULT '',
    image_mode TEXT NOT NULL DEFAULT 'contain',
    active INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS product_images (
    id TEXT PRIMARY KEY,
    mime_type TEXT NOT NULL DEFAULT 'image/webp',
    data BLOB NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    company_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    address_en TEXT NOT NULL,
    address_id TEXT NOT NULL,
    business_hours TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    company TEXT NOT NULL,
    email TEXT NOT NULL,
    whatsapp TEXT NOT NULL DEFAULT '',
    commodity TEXT NOT NULL,
    volume TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
    key TEXT PRIMARY KEY,
    attempts INTEGER NOT NULL DEFAULT 0,
    first_attempt_at TEXT NOT NULL,
    locked_until TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS email_change_tokens (
    user_id TEXT PRIMARY KEY,
    new_email TEXT NOT NULL,
    code_hash TEXT NOT NULL,
    code_salt TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_products_sort_order ON products(sort_order ASC)`,
  `CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions(expires_at)`,
]

let bootstrappedInIsolate = false

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

export function generateRandomHex(byteLength = 24) {
  const bytes = new Uint8Array(byteLength)
  crypto.getRandomValues(bytes)
  return bytesToHex(bytes)
}

export function generateSixDigitOtp() {
  const bytes = new Uint32Array(1)
  crypto.getRandomValues(bytes)
  return String(bytes[0] % 1000000).padStart(6, '0')
}

function getEnvValue(env, keyName) {
  if (!env || typeof env !== 'object') return ''
  if (typeof env[keyName] === 'string' && env[keyName].trim()) {
    return env[keyName].trim()
  }
  const matchedKey = Object.keys(env).find((k) => k.trim() === keyName)
  if (matchedKey && typeof env[matchedKey] === 'string') {
    return env[matchedKey].trim()
  }
  return ''
}

export async function sendVerificationEmail(env, { toEmail, code, displayName }) {
  const senderName = 'PT ZEFA KOMODITI NUSANTARA'
  const subject = 'Kode Verifikasi Perubahan Email Admin — PT ZEFA KOMODITI NUSANTARA'
  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px;background:#0b0906;color:#f4ebd8;border:1px solid #cfa55c;border-radius:12px;">
      <p style="font-size:11px;letter-spacing:2px;color:#cfa55c;text-transform:uppercase;margin:0 0 8px;">${senderName}</p>
      <h2 style="margin:0 0 14px;color:#f5dfa8;font-size:22px;">Verifikasi Perubahan Email Admin</h2>
      <p style="font-size:14px;line-height:1.6;color:#d6cbb6;margin:0 0 18px;">
        Halo ${displayName || 'Administrator'}, gunakan kode 6 digit di bawah ini untuk mengonfirmasi perubahan email akun Admin Anda. Kode berlaku selama <strong>10 menit</strong>.
      </p>
      <div style="text-align:center;padding:18px;background:#16110a;border:1px solid #a6895b;border-radius:10px;margin:0 0 18px;">
        <span style="font-size:30px;font-weight:700;letter-spacing:8px;color:#f5dfa8;">${code}</span>
      </div>
      <p style="font-size:12px;color:#a6895b;margin:0;">
        Jika Anda tidak meminta perubahan ini, abaikan email ini dan segera ganti kata sandi akun Admin Anda.
      </p>
    </div>
  `

  const brevoApiKey = getEnvValue(env, 'BREVO_API_KEY')
  const mailFromEmail = getEnvValue(env, 'MAIL_FROM_EMAIL')
  const resendApiKey = getEnvValue(env, 'RESEND_API_KEY')

  // Provider 1: Brevo (300 free emails/day, works with verified Gmail or custom domain)
  if (brevoApiKey) {
    const senderEmail = mailFromEmail || 'zefakomoditinusantara@gmail.com'
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoApiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: toEmail }],
        subject,
        htmlContent,
      }),
    })
    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      throw new Error(`Gagal mengirim email via Brevo (${res.status}): ${errText || 'Check BREVO_API_KEY & sender email.'}`)
    }
    return { provider: 'brevo' }
  }

  // Provider 2: Resend (3,000 free emails/month)
  if (resendApiKey) {
    const fromHeader = mailFromEmail || 'PT ZEFA Admin <onboarding@resend.dev>'
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromHeader,
        to: [toEmail],
        subject,
        html: htmlContent,
      }),
    })
    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      throw new Error(`Gagal mengirim email via Resend (${res.status}): ${errText || 'Check RESEND_API_KEY.'}`)
    }
    return { provider: 'resend' }
  }

  throw new Error(
    'Layanan pengirim email belum dikonfigurasi. Tambahkan BREVO_API_KEY (atau RESEND_API_KEY) + MAIL_FROM_EMAIL di Cloudflare Pages → Settings → Variables and secrets.',
  )
}

export async function hashPassword(password, saltHex = generateRandomHex(16)) {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  )
  return {
    salt: saltHex,
    hash: bytesToHex(new Uint8Array(derivedBits)),
  }
}

export async function verifyPassword(password, expectedHash, saltHex) {
  const { hash } = await hashPassword(password, saltHex)
  if (hash.length !== expectedHash.length) return false
  let diff = 0
  for (let i = 0; i < hash.length; i += 1) {
    diff |= hash.charCodeAt(i) ^ expectedHash.charCodeAt(i)
  }
  return diff === 0
}

export function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      Pragma: 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      ...extraHeaders,
    },
  })
}

export function verifySameOrigin(request) {
  const originHeader = request.headers.get('Origin')
  const refererHeader = request.headers.get('Referer')
  const requestOrigin = new URL(request.url).origin

  if (originHeader) {
    if (originHeader !== requestOrigin) {
      return jsonResponse({ error: 'Forbidden: cross-origin request rejected.' }, 403)
    }
    return null
  }

  if (refererHeader) {
    try {
      if (new URL(refererHeader).origin !== requestOrigin) {
        return jsonResponse({ error: 'Forbidden: cross-origin referer rejected.' }, 403)
      }
    } catch {
      return jsonResponse({ error: 'Forbidden: invalid referer.' }, 403)
    }
  }

  return null
}

export function getClientIp(request) {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown'
  )
}

export async function checkLoginRateLimit(db, key) {
  const row = await db
    .prepare('SELECT attempts, first_attempt_at, locked_until FROM login_attempts WHERE key = ?')
    .bind(key)
    .first()

  if (!row) return { blocked: false, retryMinutes: 0 }

  const now = Date.now()
  if (row.locked_until && new Date(row.locked_until).getTime() > now) {
    const remainingMs = new Date(row.locked_until).getTime() - now
    return { blocked: true, retryMinutes: Math.max(1, Math.ceil(remainingMs / 60000)) }
  }

  if (now - new Date(row.first_attempt_at).getTime() > LOGIN_WINDOW_MS) {
    await db.prepare('DELETE FROM login_attempts WHERE key = ?').bind(key).run()
    return { blocked: false, retryMinutes: 0 }
  }

  return { blocked: false, retryMinutes: 0 }
}

export async function recordFailedLoginAttempt(db, key) {
  const now = Date.now()
  const nowIso = new Date(now).toISOString()
  const row = await db
    .prepare('SELECT attempts, first_attempt_at FROM login_attempts WHERE key = ?')
    .bind(key)
    .first()

  if (!row || now - new Date(row.first_attempt_at).getTime() > LOGIN_WINDOW_MS) {
    await db
      .prepare(
        `INSERT OR REPLACE INTO login_attempts (key, attempts, first_attempt_at, locked_until)
         VALUES (?, 1, ?, NULL)`,
      )
      .bind(key, nowIso)
      .run()
    return
  }

  const nextAttempts = Number(row.attempts) + 1
  const lockedUntil =
    nextAttempts >= LOGIN_MAX_ATTEMPTS ? new Date(now + LOGIN_WINDOW_MS).toISOString() : null

  await db
    .prepare('UPDATE login_attempts SET attempts = ?, locked_until = ? WHERE key = ?')
    .bind(nextAttempts, lockedUntil, key)
    .run()
}

export async function clearLoginAttempts(db, key) {
  await db.prepare('DELETE FROM login_attempts WHERE key = ?').bind(key).run()
}

export function getDbOrError(env) {
  if (!env?.DB) {
    return {
      db: null,
      errorResponse: jsonResponse(
        {
          error:
            'Cloudflare D1 binding "DB" belum dikonfigurasi pada project Cloudflare Pages.',
        },
        503,
      ),
    }
  }
  return { db: env.DB, errorResponse: null }
}

export async function ensureSchemaAndSeed(db, env) {
  if (bootstrappedInIsolate) return

  await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)))

  // Auto-migrate existing live D1 inquiries table to add whatsapp column if missing
  const inquiryCols = await db.prepare('PRAGMA table_info(inquiries)').all()
  const hasWhatsappCol = (inquiryCols.results || []).some((col) => col.name === 'whatsapp')
  if (!hasWhatsappCol) {
    await db
      .prepare("ALTER TABLE inquiries ADD COLUMN whatsapp TEXT NOT NULL DEFAULT ''")
      .run()
  }

  // Auto-migrate existing live D1 admin_sessions table to add last_activity_at column if missing
  const sessionCols = await db.prepare('PRAGMA table_info(admin_sessions)').all()
  const hasLastActivityCol = (sessionCols.results || []).some(
    (col) => col.name === 'last_activity_at',
  )
  if (!hasLastActivityCol) {
    await db.prepare('ALTER TABLE admin_sessions ADD COLUMN last_activity_at TEXT').run()
  }

  const nowIso = new Date().toISOString()

  // Seed default site settings if missing
  const settingsRow = await db.prepare('SELECT id FROM site_settings WHERE id = 1').first()
  if (!settingsRow) {
    await db
      .prepare(
        `INSERT INTO site_settings (
          id, company_name, phone, whatsapp, email, address_en, address_id, business_hours, updated_at
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        'PT ZEFA KOMODITI NUSANTARA',
        '+62895637479952',
        '+62895637479952',
        '',
        'Depok, West Java, Indonesia',
        'Depok, Jawa Barat, Indonesia',
        'Senin - Jumat, 08:30 - 17:00 WIB',
        nowIso,
      )
      .run()
  }

  // Seed default 5 commodities if products table is empty
  const productCountRow = await db.prepare('SELECT COUNT(*) AS count FROM products').first()
  if (!productCountRow || Number(productCountRow.count) === 0) {
    const insertProductStmt = db.prepare(
      `INSERT INTO products (
        id, sort_order, name, short_name,
        category_en, category_id, summary_en, summary_id,
        details_en, details_id,
        spec_form_en, spec_form_id,
        spec_application_en, spec_application_id,
        spec_handling_en, spec_handling_id,
        image_url, image_mode, active, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )

    await db.batch(
      DEFAULT_PRODUCTS_SEED.map((p) =>
        insertProductStmt.bind(
          p.id,
          p.sort_order,
          p.name,
          p.short_name,
          p.category_en,
          p.category_id,
          p.summary_en,
          p.summary_id,
          p.details_en,
          p.details_id,
          p.spec_form_en,
          p.spec_form_id,
          p.spec_application_en,
          p.spec_application_id,
          p.spec_handling_en,
          p.spec_handling_id,
          p.image_url,
          p.image_mode,
          p.active,
          nowIso,
        ),
      ),
    )
  }

  // Seed initial admin user if admin_users table is empty
  const adminCountRow = await db.prepare('SELECT COUNT(*) AS count FROM admin_users').first()
  if (!adminCountRow || Number(adminCountRow.count) === 0) {
    const defaultEmail = (env?.ADMIN_EMAIL || 'admin@zefakomoditi.com').trim().toLowerCase()
    const defaultPassword = env?.ADMIN_PASSWORD || 'zefa2026'
    const { hash, salt } = await hashPassword(defaultPassword)
    await db
      .prepare(
        `INSERT INTO admin_users (id, email, password_hash, password_salt, display_name, role, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind('admin-1', defaultEmail, hash, salt, 'Administrator PT ZEFA', 'Super Admin', nowIso)
      .run()
  }

  bootstrappedInIsolate = true
}

export function parseCookie(request, name) {
  const cookieHeader = request.headers.get('Cookie') || ''
  const parts = cookieHeader.split(';')
  for (const part of parts) {
    const [rawKey, ...rawVal] = part.trim().split('=')
    if (rawKey === name) {
      return decodeURIComponent(rawVal.join('='))
    }
  }
  return null
}

export function buildSessionCookie(token, request, rememberMe = true) {
  const isHttps = new URL(request.url).protocol === 'https:'
  const maxAge = Math.floor((rememberMe ? SESSION_TTL_LONG_MS : SESSION_TTL_SHORT_MS) / 1000)
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAge}`,
  ]
  if (isHttps) parts.push('Secure')
  return parts.join('; ')
}

export function buildClearSessionCookie(request) {
  const isHttps = new URL(request.url).protocol === 'https:'
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
  ]
  if (isHttps) parts.push('Secure')
  return parts.join('; ')
}

export async function createAdminSession(db, userId, rememberMe = true) {
  const token = generateRandomHex(32)
  const now = Date.now()
  const ttl = rememberMe ? SESSION_TTL_LONG_MS : SESSION_TTL_SHORT_MS
  const expiresAt = new Date(now + ttl).toISOString()
  const createdAt = new Date(now).toISOString()

  await db
    .prepare(
      `INSERT INTO admin_sessions (token, user_id, expires_at, last_activity_at, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .bind(token, userId, expiresAt, createdAt, createdAt)
    .run()

  return { token, expiresAt }
}

export async function requireAdminSession(request, db, env) {
  const token = parseCookie(request, SESSION_COOKIE_NAME)
  if (!token) {
    return {
      user: null,
      token: null,
      errorResponse: jsonResponse({ error: 'Unauthorized' }, 401),
    }
  }

  const row = await db
    .prepare(
      `SELECT s.token, s.expires_at, s.last_activity_at, s.created_at,
              u.id, u.email, u.display_name, u.role
       FROM admin_sessions s
       INNER JOIN admin_users u ON u.id = s.user_id
       WHERE s.token = ?`,
    )
    .bind(token)
    .first()

  const now = Date.now()
  const idleTimeoutMs = getSessionIdleTimeoutMs(env)
  const lastActivityMs = row ? new Date(row.last_activity_at || row.created_at).getTime() : 0
  const isHardExpired = !row || new Date(row.expires_at).getTime() <= now
  const isIdleExpired = Boolean(row) && Number.isFinite(lastActivityMs) && now - lastActivityMs > idleTimeoutMs

  if (isHardExpired || isIdleExpired) {
    if (row) {
      await db.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(token).run()
    }
    return {
      user: null,
      token: null,
      errorResponse: jsonResponse(
        {
          error: isIdleExpired ? 'Session expired due to inactivity.' : 'Session expired',
          reason: isIdleExpired ? 'idle' : 'expired',
        },
        401,
        { 'Set-Cookie': buildClearSessionCookie(request) },
      ),
    }
  }

  if (!row.last_activity_at || now - lastActivityMs >= SESSION_ACTIVITY_TOUCH_MS) {
    await db
      .prepare('UPDATE admin_sessions SET last_activity_at = ? WHERE token = ?')
      .bind(new Date(now).toISOString(), token)
      .run()
  }

  return {
    token,
    user: {
      id: row.id,
      email: row.email,
      displayName: row.display_name,
      role: row.role,
    },
    errorResponse: null,
  }
}

export function serializeProduct(row) {
  return {
    id: row.id,
    sortOrder: Number(row.sort_order ?? 0),
    name: row.name,
    shortName: row.short_name,
    categoryEn: row.category_en,
    categoryId: row.category_id,
    summaryEn: row.summary_en,
    summaryId: row.summary_id,
    detailsEn: row.details_en || '',
    detailsId: row.details_id || '',
    specFormEn: row.spec_form_en || '',
    specFormId: row.spec_form_id || '',
    specApplicationEn: row.spec_application_en || '',
    specApplicationId: row.spec_application_id || '',
    specHandlingEn: row.spec_handling_en || '',
    specHandlingId: row.spec_handling_id || '',
    image: row.image_url || '',
    imageMode: row.image_mode === 'cover' ? 'cover' : 'contain',
    active: Boolean(row.active),
    updatedAt: row.updated_at || '',
  }
}

export function serializeSettings(row) {
  if (!row) {
    return {
      companyName: 'PT ZEFA KOMODITI NUSANTARA',
      phone: '+62895637479952',
      whatsapp: '+62895637479952',
      email: '',
      addressEn: 'Depok, West Java, Indonesia',
      addressId: 'Depok, Jawa Barat, Indonesia',
      businessHours: 'Senin - Jumat, 08:30 - 17:00 WIB',
    }
  }
  return {
    companyName: row.company_name,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email || '',
    addressEn: row.address_en,
    addressId: row.address_id,
    businessHours: row.business_hours,
  }
}

export function serializeInquiry(row) {
  const dateObj = row.created_at ? new Date(row.created_at) : null
  const formattedDate =
    dateObj && !Number.isNaN(dateObj.getTime())
      ? dateObj.toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : row.created_at || ''

  return {
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    whatsapp: row.whatsapp || '',
    commodity: row.commodity,
    volume: row.volume || '',
    message: row.message,
    status: row.status === 'replied' ? 'replied' : 'new',
    date: formattedDate,
    createdAt: row.created_at,
  }
}

function decodeBase64ToBytes(base64Str) {
  const binary = atob(base64Str)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export async function persistProductImageIfDataUrl(db, rawImage) {
  if (!rawImage || typeof rawImage !== 'string') return ''
  if (!rawImage.startsWith('data:image/')) {
    return rawImage
  }

  const match = rawImage.match(/^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/=]+)$/)
  if (!match) {
    throw new Error('Format foto tidak valid. Gunakan WebP, PNG, atau JPG/JPEG.')
  }

  const mimeType = match[1]
  const bytes = decodeBase64ToBytes(match[2])
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error('Ukuran foto melebihi batas maksimal 2 MB.')
  }

  const imageId = `img-${generateRandomHex(10)}`
  await db
    .prepare(
      `INSERT INTO product_images (id, mime_type, data, created_at) VALUES (?, ?, ?, ?)`,
    )
    .bind(imageId, mimeType, bytes, new Date().toISOString())
    .run()

  return `/api/images/${imageId}`
}

export async function deleteStoredImageByUrl(db, imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string') return
  if (!imageUrl.startsWith('/api/images/')) return
  const imageId = imageUrl.slice('/api/images/'.length)
  if (!imageId) return
  await db.prepare('DELETE FROM product_images WHERE id = ?').bind(imageId).run()
}
