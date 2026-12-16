import type { Config } from '@netlify/functions'
import { collect } from '../../journal.mjs'

export default async () => {
  const feed = await collect()
  return Response.json(feed, {
    status: feed.items.length ? 200 : 503,
    headers: {
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

export const config: Config = {
  path: '/journal',
  method: ['GET'],
}
