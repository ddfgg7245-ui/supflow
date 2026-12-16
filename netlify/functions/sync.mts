import type { Config, Context } from '@netlify/functions'
import { getUser } from '@netlify/identity'
import { getDatabase } from '@netlify/database'

const MAX_BYTES = 2_000_000

export default async (req: Request, _context: Context) => {
  const user = await getUser()
  if (!user) return Response.json({ error: 'Authentification requise' }, { status: 401 })

  const db = getDatabase()

  if (req.method === 'GET') {
    const rows = await db.sql<{ payload: unknown; updated_at: string }>`
      SELECT payload, updated_at FROM user_profiles WHERE user_id = ${user.id} LIMIT 1
    `
    const row = rows[0]
    return Response.json(
      row ? { payload: row.payload, updatedAt: row.updated_at } : { payload: null, updatedAt: null },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  }

  if (req.method === 'PUT') {
    const raw = await req.text()
    if (raw.length > MAX_BYTES) {
      return Response.json({ error: 'Sauvegarde trop volumineuse (max 2 Mo).' }, { status: 413 })
    }
    let body: { payload?: Record<string, unknown> }
    try {
      body = JSON.parse(raw)
    } catch {
      return Response.json({ error: 'JSON invalide' }, { status: 400 })
    }
    const payload = body?.payload
    if (!payload || typeof payload !== 'object' || !Array.isArray(payload.subjects)) {
      return Response.json({ error: 'Format de profil invalide' }, { status: 400 })
    }
    const now = new Date().toISOString()
    await db.sql`
      INSERT INTO user_profiles (user_id, email, payload, updated_at)
      VALUES (${user.id}, ${user.email || null}, ${JSON.stringify(payload)}::jsonb, ${now}::timestamptz)
      ON CONFLICT (user_id)
      DO UPDATE SET email = EXCLUDED.email, payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at
    `
    return Response.json({ ok: true, updatedAt: now }, { headers: { 'Cache-Control': 'no-store' } })
  }

  return new Response('Méthode non autorisée', { status: 405 })
}

export const config: Config = {
  path: '/api/sync',
  method: ['GET', 'PUT'],
}
