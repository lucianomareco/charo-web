import { youtubeId } from './content'

export type SetCard = {
  id: string
  platform: 'youtube' | 'soundcloud'
  title: string
  place?: string | null
  cover: string | null
  /** Player URL, loaded only after the visitor presses play. */
  embed: string
  href: string
}

type SetInput = { id?: string | null; url?: string | null; title?: string | null; place?: string | null }

const DAY = 60 * 60 * 24

async function oembed(endpoint: string): Promise<{ title?: string; thumbnail_url?: string } | null> {
  try {
    const res = await fetch(endpoint, { next: { revalidate: DAY } })
    return res.ok ? await res.json() : null
  } catch {
    return null
  }
}

async function youtubeCover(id: string) {
  const max = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`
  try {
    const res = await fetch(max, { method: 'HEAD', next: { revalidate: DAY } })
    if (res.ok) return max
  } catch {}
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

// Turns the admin links into cards: cover and title come from the platform's
// public oEmbed (cached a day); a title typed in the admin wins.
export async function resolveSets(sets: SetInput[] | null | undefined): Promise<SetCard[]> {
  const cards = await Promise.all(
    (sets || []).map(async (s, i): Promise<SetCard | null> => {
      const url = s.url?.trim()
      if (!url) return null
      const id = s.id || `set-${i}`
      const yt = youtubeId(url)
      if (yt) {
        const [meta, cover] = await Promise.all([
          oembed(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${yt}`)}`),
          youtubeCover(yt),
        ])
        return {
          id,
          platform: 'youtube',
          title: s.title || meta?.title || 'YouTube',
          place: s.place,
          cover,
          embed: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1`,
          href: `https://www.youtube.com/watch?v=${yt}`,
        }
      }
      if (/soundcloud\.com/.test(url)) {
        const meta = await oembed(`https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(url)}`)
        return {
          id,
          platform: 'soundcloud',
          title: s.title || meta?.title?.replace(/ by [^]+$/, '') || 'SoundCloud',
          place: s.place,
          cover: meta?.thumbnail_url || null,
          embed: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&visual=true&hide_related=true&show_comments=false&show_reposts=false`,
          href: url,
        }
      }
      return null
    }),
  )
  return cards.filter((c): c is SetCard => c !== null)
}
