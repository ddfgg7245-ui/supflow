import type { Config, Context } from '@netlify/functions'
import { getUser, admin } from '@netlify/identity'
import { getDatabase } from '@netlify/database'
import { getStore } from '@netlify/blobs'

export default async (req: Request, context: Context) => {
  if (req.method !== 'DELETE') return new Response('Méthode non autorisée', { status: 405 })
  const user = await getUser()
  if (!user) return Response.json({ error: 'Authentification requise' }, { status: 401 })

  const db = getDatabase()
  await db.sql`DELETE FROM user_profiles WHERE user_id = ${user.id}`
  await db.sql`DELETE FROM ai_usage WHERE user_id = ${user.id}`

  const isProd = context.deploy?.context === 'production'
  const store = getStore(isProd ? 'supflow-files-prod' : 'supflow-files-preview')
  const { blobs } = await store.list({ prefix: `${user.id}/` })
  for (const item of blobs) {
    await store.delete(item.key)
  }

  await admin.deleteUser(user.id)
  return Response.json({ deleted: true }, { headers: { 'Cache-Control': 'no-store' } })
}

export const config: Config = {
  path: '/api/account',
  method: ['DELETE'],
}
