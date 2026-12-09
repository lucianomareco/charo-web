// The career page, in the same language as the bio page: a full-screen photo
// with the title cut out of a band, the counts on top, then cream panels with
// numbered lists (residencies, hotels, shows, brands) and the booking close.
import type { Home, Site } from '@/payload-types'
import { paragraphs } from '@/lib/content'
import type { Locale, UI } from '@/lib/i18n'
import { BookingClose, Squares } from './BioPage'
import { Pic, Stars } from './sections'

type P = { home: Home; site: Site; t: UI; locale: Locale }
type Item = { id?: string | null; name: string; meta?: string | null }

const pad = (n: number) => String(n).padStart(2, '0')

function ListPanel({
  label,
  body,
  items,
  stacked,
}: {
  label: string
  body?: string | null
  items: Item[]
  stacked?: boolean
}) {
  if (!items.length) return null
  return (
    <article className="bio2-panel bio2-panel-list">
      <Squares />
      <h2 className="bio2-label">
        {label} ({pad(items.length)})
      </h2>
      {paragraphs(body).map((p, i) => (
        <p key={i} className="bio2-sub">
          {p}
        </p>
      ))}
      <ol className={`bio2-list${stacked ? ' bio2-list-stacked' : ''}`}>
        {items.map((v, i) => (
          <li key={v.id || i}>
            <span className="bio2-n">{pad(i + 1)}</span>
            <span className="bio2-name">{v.name}</span>
            {v.meta && <span className="bio2-meta">{v.meta}</span>}
          </li>
        ))}
      </ol>
    </article>
  )
}

export function CareerPage({ home, site, t, locale }: P) {
  const { residencies, career } = home
  const venues = (residencies?.venues || []).map((v) => ({ id: v.id, name: v.name, meta: v.place }))
  const hotels = (career?.hotels || []).map((v) => ({ id: v.id, name: v.name, meta: v.place }))
  const shows = (career?.shows || []).map((v) => ({ id: v.id, name: v.name, meta: v.place }))
  const brands = (career?.brands || []).map((b) => ({ id: b.id, name: b.name, meta: b.detail }))
  const counts = [
    [venues.length, t.counts.residencies],
    [hotels.length, t.counts.hotels],
    [shows.length, t.counts.shows],
    [brands.length, t.counts.brands],
  ].filter(([n]) => n) as [number, string][]

  return (
    <div className="bio2">
      {/* 1 · Hero: a photo, the counts, the title cut out of the band */}
      <section className="bio2-hero" aria-label={t.nav.career}>
        <div className="bio2-hero-media bio2-hero-photo">
          <Pic m={residencies?.image} sizes="100vw" eager />
        </div>
        {counts.length > 0 && (
          <ul className="bio2-facts">
            {counts.map(([n, label]) => (
              <li key={label}>
                {pad(n)} {label}
              </li>
            ))}
          </ul>
        )}
        <div className="bio2-hero-bar">
          <span>[ {t.scroll} ]</span>
          <span>[ {t.nav.career} ]</span>
        </div>
        <h1 className="bio2-knockout">
          <Stars text={t.careerTitle} />
        </h1>
      </section>

      {/* 2 · Cream panels, one per list */}
      <div className="bio2-panels bio2-panels-compact">
        <ListPanel label={residencies?.heading || t.counts.residencies} body={residencies?.body} items={venues} />
        <ListPanel label={career?.hotelsHeading || t.hotels} body={career?.hotelsBody} items={hotels} />
        <ListPanel label={career?.heading || t.shows} items={shows} />
        <ListPanel label={career?.brandsHeading || t.brands} items={brands} stacked />
      </div>

      <BookingClose home={home} site={site} t={t} locale={locale} />
    </div>
  )
}
