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

// A media item as a page cover (photo or video) for components/BioHeroVideo.
export function coverFile(ref: MediaRef): { src: string; video: boolean; srcSet: string | null } | null {
  const m = media(ref)
  if (!m?.url) return null
  if (m.mimeType?.startsWith('video/')) return { src: m.url, video: true, srcSet: null }
  const srcSet = [
    m.sizes?.large?.url && `${m.sizes.large.url} ${m.sizes.large.width}w`,
    m.width && `${m.url} ${m.width}w`,
  ]
    .filter(Boolean)
    .join(', ')
  return { src: m.sizes?.large?.url || m.url, video: false, srcSet: srcSet || null }
}

// Lines of a textarea, one item per non-empty line.
export const lines = (text?: string | null) =>
  (text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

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
