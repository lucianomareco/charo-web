import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media } from '@/payload-types'
import type { Locale } from './i18n'

export async function getContent(locale: Locale) {
  const payload = await getPayload({ config })
  const [home, site] = await Promise.all([
    payload.findGlobal({ slug: 'home', locale, depth: 2 }),
    payload.findGlobal({ slug: 'site', locale, depth: 1 }),
  ])
  return { home, site }
}

export type MediaRef = number | Media | null | undefined

export const media = (ref: MediaRef): Media | null =>
  ref && typeof ref === 'object' ? ref : null

export const paragraphs = (text?: string | null) =>
  (text || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

export function youtubeId(url?: string | null) {
  if (!url) return null
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/)
  return m ? m[1] : null
}
