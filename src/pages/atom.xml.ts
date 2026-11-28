import type { APIRoute } from 'astro'
import config from '@/site-config'
import { getBlogCollection, sortMDByDate } from '@/server'

function xml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&apos;')
}

export const GET: APIRoute = async ({ site }) => {
  const base = site!
  const posts = sortMDByDate((await getBlogCollection()).filter(post => !post.data.draft)).slice(0, 20)
  const updates = posts.map(post => (post.data.updatedDate ?? post.data.publishDate).getTime())
  const updated = new Date(updates.length ? Math.max(...updates) : 0).toISOString()

  const entries = posts.map(({ id, data }) => {
    const url = xml(new URL(`/blog/${encodeURIComponent(id)}/`, base).href)
    const stableId = xml(data.legacyPath ? new URL(data.legacyPath, base).href : url)
    return `<entry>
      <title>${xml(data.title)}</title>
      <id>${stableId}</id>
      <link href="${url}"/>
      <published>${data.publishDate.toISOString()}</published>
      <updated>${(data.updatedDate ?? data.publishDate).toISOString()}</updated>
      <summary>${xml(data.description)}</summary>
    </entry>`
  })

  return new Response(`<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${xml(base.href)}</id>
  <title>${xml(config.title)}</title>
  <subtitle>${xml(config.description ?? '')}</subtitle>
  <author><name>${xml(config.author)}</name></author>
  <link href="${xml(new URL('/atom.xml', base).href)}" rel="self"/>
  <link href="${xml(base.href)}"/>
  <updated>${updated}</updated>
  ${entries.join('\n')}
</feed>`, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } })
}
