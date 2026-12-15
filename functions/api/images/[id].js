import { ensureSchemaAndSeed, getDbOrError } from '../../_lib/db.js'

export async function onRequestGet({ env, params }) {
  const { db, errorResponse } = getDbOrError(env)
  if (errorResponse) return errorResponse

  const id = String(params?.id || '').trim()
  if (!id) {
    return new Response('Not found', { status: 404 })
  }

  try {
    await ensureSchemaAndSeed(db, env)
    const row = await db
      .prepare('SELECT mime_type, data FROM product_images WHERE id = ?')
      .bind(id)
      .first()

    if (!row || !row.data) {
      return new Response('Not found', { status: 404 })
    }

    const body = row.data instanceof Uint8Array ? row.data : new Uint8Array(row.data)
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': row.mime_type || 'image/webp',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new Response('Failed to load image', { status: 500 })
  }
}
