// The Zodiac page, in the same language as the bio: a pinned full-screen photo
// with the title cut out of a band, then dark panels (the story and the list of
// editions), the photos full width and landscape, and the booking close.
import type { Home, Site } from '@/payload-types'
import { coverFile, lines, media, paragraphs } from '@/lib/content'
import type { Locale, UI } from '@/lib/i18n'
import { BookingClose, Squares } from './BioPage'
import { Stars } from './sections'
import { PageCover } from './BioHeroVideo'
import { ZodiacGallery, type GalleryItem } from './ZodiacGallery'

type P = { home: Home; site: Site; t: UI; locale: Locale }

const pad = (n: number) => String(n).padStart(2, '0')

export function ZodiacPage({ home, site, t, locale }: P) {
  const { production, screens } = home
  const editions = production?.editions || []
  // The gallery: its own photos and videos, no titles.
  const orbitMedia = (production?.orbit || []).map(media).filter((m): m is NonNullable<typeof m> => !!m?.url)
  // The pinned photo at the top: the first gallery photo the home does not
  // already show (booking, career), so the page does not repeat pictures.
  const usedElsewhere = new Set([media(screens?.bookingImage)?.id, media(screens?.sceneImage)?.id].filter(Boolean))
  const heroPhoto = orbitMedia.find((m) => !m.mimeType?.startsWith('video/') && !usedElsewhere.has(m.id))
  // The cover set in the admin wins over that photo.
  const cover = coverFile(production?.cover) || coverFile(heroPhoto)
  const coverTall = coverFile(production?.coverMobile)
  // Lines over the cover: set in the admin, else the number of editions.
  const facts = lines(production?.coverFacts).length
    ? lines(production?.coverFacts)
    : editions.length
      ? [`${pad(editions.length)} ${t.editions}`]
      : []
  const items: GalleryItem[] = orbitMedia.map((m, i) => {
    const id = `${m.id}-${i}`
    if (m.mimeType?.startsWith('video/')) return { id, video: m.url, alt: m.alt }
    const srcSet = [
      m.sizes?.thumb?.url && `${m.sizes.thumb.url} ${m.sizes.thumb.width}w`,
      m.sizes?.large?.url && `${m.sizes.large.url} ${m.sizes.large.width}w`,
    ]
      .filter(Boolean)
      .join(', ')
    return { id, src: m.sizes?.large?.url || m.url, srcSet: srcSet || null, alt: m.alt }
  })
  const body = paragraphs(production?.body)

  return (
    <div className="bio2 zodiac2">
      <div className="bio2-stack">
        <div className={`bio2-hero-media bio2-hero-photo${production?.coverDots ? ' has-dots' : ''}`} aria-hidden="true">
          {cover && <PageCover className="bio2-hero-video" wide={cover} tall={coverTall} />}
        </div>
        <section className="bio2-hero" aria-label={t.nav.zodiac}>
          {facts.length > 0 && (
            <ul className="bio2-facts">
              {facts.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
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

      {/* Photo gallery: the picked photo fills the section, a strip with a large frame crosses it. */}
      <ZodiacGallery items={items} label={t.nav.gallery} prevLabel={t.setPrev} nextLabel={t.next} />

      <BookingClose home={home} site={site} t={t} locale={locale} />
    </div>
  )
}
