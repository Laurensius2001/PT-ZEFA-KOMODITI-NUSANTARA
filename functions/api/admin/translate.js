import {
  ensureSchemaAndSeed,
  getDbOrError,
  jsonResponse,
  requireAdminSession,
  verifySameOrigin,
} from '../../_lib/db.js'

const ALLOWED_FIELDS = [
  'category',
  'summary',
  'details',
  'specForm',
  'specApplication',
  'specHandling',
]

function extractJsonObject(rawText) {
  if (!rawText) return null
  if (typeof rawText === 'object') return rawText

  const cleaned = String(rawText)
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1))
      } catch {
        return null
      }
    }
    return null
  }
}

async function translateWithWorkersAI(ai, productName, fieldsToTranslate) {
  const systemPrompt = [
    'You are a senior B2B international commodity export copywriter for PT ZEFA KOMODITI NUSANTARA (Indonesia).',
    'Translate the provided Indonesian product fields into natural, polished, commercial international trade English.',
    'Rules:',
    '1. Return ONLY a valid JSON object containing the exact same keys as the input object, with translated English string values.',
    '2. Keep short label fields ("category", "specForm", "specApplication", "specHandling") concise and scannable (2-6 words, Title Case or clean noun phrase, no trailing period).',
    '3. Keep "summary" and "details" natural, authoritative, and B2B export-grade (similar to luxury commodity trade catalogs).',
    '4. Preserve standard commodity trade terms and abbreviations such as PKM, Greenbeans, Agarwood, Briquettes, FCL, bulk sacks, moisture-controlled, etc.',
    '5. Do not add markdown fences, notes, or extra keys.',
  ].join('\n')

  const userPrompt = JSON.stringify({
    productName: productName || '',
    sourceIndonesianFields: fieldsToTranslate,
  })

  const models = ['@cf/meta/llama-3.1-8b-instruct', '@cf/meta/llama-3.1-8b-instruct-fast']
  let lastError = null

  for (const model of models) {
    try {
      const result = await ai.run(model, {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.2,
        max_tokens: 900,
      })

      const rawOutput =
        result?.response ??
        result?.choices?.[0]?.message?.content ??
        (typeof result === 'string' ? result : null)

      const parsed = extractJsonObject(rawOutput)
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON response from Workers AI')
      }

      const translations = {}
      let matchedCount = 0
      for (const key of Object.keys(fieldsToTranslate)) {
        const val = parsed[key]
        if (typeof val === 'string' && val.trim()) {
          translations[key] = val.trim()
          matchedCount += 1
        }
      }

      if (matchedCount > 0) {
        return { translations, provider: 'workers-ai', model }
      }
    } catch (err) {
      lastError = err
    }
  }

  throw lastError || new Error('Workers AI translation failed')
}

async function translateSingleViaGoogleGtx(text) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=en&dt=t&q=${encodeURIComponent(text)}`
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`Google translate fallback failed (${res.status})`)
  const data = await res.json()
  if (!Array.isArray(data?.[0])) throw new Error('Unexpected translation response')
  return data[0]
    .map((chunk) => (Array.isArray(chunk) ? chunk[0] : ''))
    .join('')
    .trim()
}

async function translateSingleViaMyMemory(text) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=id|en`
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`MyMemory fallback failed (${res.status})`)
  const data = await res.json()
  const translated = String(data?.responseData?.translatedText || '').trim()
  if (!translated) throw new Error('Empty MyMemory response')
  return translated
}

async function translateWithFallback(fieldsToTranslate) {
  const entries = Object.entries(fieldsToTranslate)
  const translatedEntries = await Promise.all(
    entries.map(async ([key, text]) => {
      try {
        const translated = await translateSingleViaGoogleGtx(text)
        return [key, translated || text]
      } catch {
        try {
          const translated = await translateSingleViaMyMemory(text)
          return [key, translated || text]
        } catch {
          return [key, text]
        }
      }
    }),
  )

  return {
    translations: Object.fromEntries(translatedEntries),
    provider: 'fallback',
  }
}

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
    const productName = String(body?.name || '').trim()
    const rawFields = body?.fields && typeof body.fields === 'object' ? body.fields : {}

    const fieldsToTranslate = {}
    for (const key of ALLOWED_FIELDS) {
      const value = String(rawFields[key] || '').trim()
      if (value) {
        fieldsToTranslate[key] = value.slice(0, 1500)
      }
    }

    if (Object.keys(fieldsToTranslate).length === 0) {
      return jsonResponse({ error: 'Tidak ada teks Bahasa Indonesia untuk diterjemahkan.' }, 400)
    }

    if (env?.AI && typeof env.AI.run === 'function') {
      try {
        const aiResult = await translateWithWorkersAI(env.AI, productName, fieldsToTranslate)
        // Fill any missing keys via fallback just in case
        const missingFields = {}
        for (const [key, val] of Object.entries(fieldsToTranslate)) {
          if (!aiResult.translations[key]) missingFields[key] = val
        }
        if (Object.keys(missingFields).length > 0) {
          const filled = await translateWithFallback(missingFields)
          Object.assign(aiResult.translations, filled.translations)
        }
        return jsonResponse(aiResult)
      } catch {
        // Gracefully degrade to fallback translator if Workers AI fails transiently
      }
    }

    const fallbackResult = await translateWithFallback(fieldsToTranslate)
    return jsonResponse(fallbackResult)
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to translate product copy.' },
      500,
    )
  }
}
