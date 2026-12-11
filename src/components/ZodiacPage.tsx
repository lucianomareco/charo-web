// The Zodiac page, in the same language as the bio: a pinned full-screen photo
// with the title cut out of a band, then dark panels (the story and the list of
// editions), the photos full width and landscape, and the booking close.
import type { Home, Site } from '@/payload-types'
import { media, paragraphs } from '@/lib/content'
import type { Locale, UI } from '@/lib/i18n'
import { BookingClose, Squares } from './BioPage'
import { Pic, Stars } from './sections'
import { ZodiacOrbitGL, type OrbitCard } from './ZodiacOrbitGL'

type P = { home: Home; site: Site; t: UI; locale: Locale }

const pad = (n: number) => String(n).padStart(2, '0')

export function ZodiacPage({ home, site, t, locale }: P) {
  const { production, screens } = home
  const editions = production?.editions || []
  // Photos of the editions, each once, leaving out the ones the home already
  // shows (booking, career): the page should not repeat pictures.
  const usedElsewhere = new Set([media(screens?.bookingImage)?.id, media(screens?.sceneImage)?.id].filter(Boolean))
  const seen = new Set<number | string>()
  const photos = editions
    .map((e) => media(e.image))
    .filter((m): m is NonNullable<typeof m> => {
      if (!m?.id || m.mimeType?.startsWith('video/') || seen.has(m.id) || usedElsewhere.has(m.id)) return false
      seen.add(m.id)
      return true
    })
  const [heroPhoto] = photos
  // The orbit is a plain gallery: its own photos and videos, no titles. Until
  // it has any, it falls back to the photos of the editions.
  const orbitMedia = (production?.orbit?.length ? production.orbit : editions.map((e) => e.image))
    .map(media)
    .filter((m): m is NonNullable<typeof m> => !!m?.url)
  const cards: OrbitCard[] = orbitMedia.map((m, i) => {
    const id = `${m.id}-${i}`
    if (m.mimeType?.startsWith('video/')) return { id, video: m.url, full: m.url, alt: m.alt }
    const srcSet = [
      m.sizes?.thumb?.url && `${m.sizes.thumb.url} ${m.sizes.thumb.width}w`,
      m.sizes?.large?.url && `${m.sizes.large.url} ${m.sizes.large.width}w`,
    ]
      .filter(Boolean)
      .join(', ')
    return { id, src: m.sizes?.large?.url || m.url, srcSet: srcSet || null, full: m.url, alt: m.alt }
  })
  const body = paragraphs(production?.body)

  return (
    <div className="bio2 zodiac2">
      <div className="bio2-stack">
        <div className="bio2-hero-media bio2-hero-photo" aria-hidden="true">
          {heroPhoto && <Pic m={heroPhoto} sizes="100vw" eager />}
        </div>
        <section className="bio2-hero" aria-label={t.nav.zodiac}>
          {editions.length > 0 && (
            <ul className="bio2-facts">
              <li>
                {pad(editions.length)} {t.editions}
              </li>
            </ul>
          )}
          <div className="bio2-hero-bar">
            <span>[ {t.scroll} ]</span>
            <span>[ {production?.heading || t.nav.zodiac} ]</span>
          </div>
          <h1 className="bio2-knockout zodiac2-knockout">
            <Stars text={t.zodiacTitle} />
          </h1>
        </section>

        <div className="bio2-panels bio2-panels-compact">
          <article className="bio2-panel bio2-panel-intro">
            <Squares />
            {body[0] && (
              <p className="bio2-sub" data-reveal>
                {body[0]}
              </p>
            )}
            {body.slice(1).map((p, i) => (
              <p key={i} className="bio2-small">
                {p}
              </p>
            ))}
            {production?.zodiacUrl && (
              <a className="bio2-close-cta zodiac2-cta" href={production.zodiacUrl} target="_blank" rel="noopener noreferrer">
                [ {t.followZodiac} ↗ ]
              </a>
            )}
          </article>
          {editions.length > 0 && (
            <article className="bio2-panel bio2-panel-list">
              <Squares />
              <h2 className="bio2-label">
                {t.editions} ({pad(editions.length)})
              </h2>
              <ol className="bio2-list">
                {editions.map((e, i) => (
                  <li key={e.id || i}>
                    <span className="bio2-n">{pad(i + 1)}</span>
                    <span className="bio2-name">{e.sign}</span>
                    {e.venue && <span className="bio2-meta">{e.venue}</span>}
                  </li>
                ))}
              </ol>
            </article>
          )}
        </div>
      </div>

      {/* Photos and videos orbiting the light (replaces the photo strip). */}
      <ZodiacOrbitGL cards={cards} label={t.nav.gallery} prevLabel={t.setPrev} nextLabel={t.next} closeLabel={t.close} />

      <BookingClose home={home} site={site} t={t} locale={locale} />
    </div>
  )
}
