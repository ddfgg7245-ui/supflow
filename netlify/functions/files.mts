import type { Config, Context } from '@netlify/functions'
import { getUser } from '@netlify/identity'
import { getStore } from '@netlify/blobs'

const MAX_BYTES = 5_242_880

function scopedStore(context: Context) {
  const isProd = context.deploy?.context === 'production'
  return getStore(isProd ? 'supflow-files-prod' : 'supflow-files-preview')
}

export default async (req: Request, context: Context) => {
  const user = await getUser()
  if (!user) return Response.json({ error: 'Authentification requise' }, { status: 401 })

  const rawKey = context.params?.key || ''
  if (!/^[a-zA-Z0-9_-]{4,80}$/.test(rawKey)) {
    return Response.json({ error: 'Identifiant de fichier invalide' }, { status: 400 })
  }

  const store = scopedStore(context)
  const blobKey = `${user.id}/${rawKey}`

  if (req.method === 'GET') {
    const entry = await store.getWithMetadata(blobKey, { type: 'arrayBuffer' })
    if (entry === null) return new Response('Fichier introuvable', { status: 404 })
    const meta = (entry.metadata || {}) as { name?: string; type?: string }
    return new Response(entry.data, {
      status: 200,
      headers: {
        'Content-Type': meta.type || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${(meta.name || rawKey).replace(/[^a-zA-Z0-9._-]/g, '_')}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  }

  if (req.method === 'PUT') {
    const buf = await req.arrayBuffer()
    if (!buf.byteLength || buf.byteLength > MAX_BYTES) {
      return Response.json({ error: 'Taille de fichier non autorisée (5 Mo max).' }, { status: 413 })
    }
    const name = decodeURIComponent(req.headers.get('x-file-name') || rawKey).slice(0, 120)
    const type = req.headers.get('content-type') || 'application/octet-stream'
    await store.set(blobKey, buf, { metadata: { name, type } })
    return Response.json({ ok: true })
  }

  if (req.method === 'DELETE') {
    await store.delete(blobKey)
    return Response.json({ deleted: true })
  }

  return new Response('Méthode non autorisée', { status: 405 })
}

export const config: Config = {
  path: '/api/files/:key',
  method: ['GET', 'PUT', 'DELETE'],
}
