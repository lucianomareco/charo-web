// The bio page, laid out after productionportugal.com/about-us: a full-screen
// looping video with the statement cut out of a white band, then white panels
// (text, photo, numbers, numbered lists), the career lists, press cards on dark, and a closing
// video screen that leads to booking. Mobile first: one column, two on desktop.
import type { Home, Site } from '@/payload-types'
import { SetsGallery } from '@/components/SetsGallery'
import { resolveSets } from '@/lib/sets'
import { SocialIcon } from '@/components/SocialIcon'
import { coverFile, lines, paragraphs } from '@/lib/content'
import type { Locale, UI } from '@/lib/i18n'
import { Pic, socialIcons, socialsOf, Stars } from './sections'
import { BioHeroVideo } from './BioHeroVideo'
import { CAREER_ANCHOR } from '@/lib/pages'

const VIDEO = '/media/bio-loop.mp4'
const POSTER = '/media/bio-loop.jpg'

type P = { home: Home; site: Site; t: UI; locale: Locale }

const pad = (n: number) => String(n).padStart(2, '0')

type Item = { id?: string | null; name: string; meta?: string | null }

function ListPanel({
  label,
  body,
  items,
  stacked,
  more,
}: {
  label: string
  body?: string | null
  items: Item[]
  stacked?: boolean
  /** Closing row after the numbered items, e.g. "+ otros". */
  more?: string | null
}) {
  if (!items.length) return null
  return (
    <article className="bio2-panel bio2-panel-list">
      <Squares />
      <h2 className="bio2-label">
        {/* With a closing line ("+ otros") the count reads 17+. */}
        {label} ({pad(items.length)}{more ? '+' : ''})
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
        {more && (
          <li className="bio2-more">
            <span className="bio2-n" aria-hidden="true" />
            <span className="bio2-name">{more}</span>
          </li>
        )}
      </ol>
    </article>
  )
}

// Career (it used to be its own page): shows, hotels, residencies and brands as numbered lists.
function CareerPanels({ home, t }: Pick<P, 'home' | 't'>) {
  const { residencies, career } = home
  const venues = (residencies?.venues || []).map((v) => ({ id: v.id, name: v.name, meta: v.place }))
  const hotels = (career?.hotels || []).map((v) => ({ id: v.id, name: v.name, meta: v.place }))
  const shows = (career?.shows || []).map((v) => ({ id: v.id, name: v.name, meta: v.place }))
  const brands = (career?.brands || []).map((b) => ({ id: b.id, name: b.name, meta: b.detail }))
  if (!venues.length && !hotels.length && !shows.length && !brands.length) return null
  return (
    <div className="bio2-panels bio2-panels-compact bio2-career" id={CAREER_ANCHOR} aria-label={t.nav.career}>
      <ListPanel label={career?.heading || t.shows} items={shows} more={career?.showsMore} />
      <ListPanel label={career?.hotelsHeading || t.hotels} body={career?.hotelsBody} items={hotels} />
      <ListPanel label={residencies?.heading || t.counts.residencies} body={residencies?.body} items={venues} />
      <ListPanel label={career?.brandsHeading || t.brands} items={brands} stacked />
    </div>
  )
}

export function Squares() {
  return (
    <div className="bio2-squares" aria-hidden="true">
      <i />
      <i />
    </div>
  )
}

export function LoopVideo({ className, eager }: { className: string; eager?: boolean }) {
  return (
    <video
      className={className}
      src={VIDEO}
      poster={POSTER}
      autoPlay
      muted
      loop
      playsInline
      preload={eager ? 'auto' : 'metadata'}
      aria-hidden="true"
    />
  )
}

export async function BioPage({ home, site, t, locale }: P) {
  const { hero, bio, lineup, music, press, screens } = home
  const paras = paragraphs(bio?.body)
  const stats = bio?.stats || []
  const artists = lineup?.artists || []
  // Older content had a single YouTube link; it shows as the first set until sets are added.
  const sets = await resolveSets(
    music?.sets?.length ? music.sets : music?.youtubeUrl ? [{ id: 'yt', url: music.youtubeUrl }] : [],
  )
  const socials = socialsOf(site)
  // The home already says who she is and how she sounds; this page has its own title.
  const statement = t.bioTitle
  // Lines over the cover: set in the admin, else the location from the home hero.
  const facts = lines(bio?.coverFacts).length ? lines(bio?.coverFacts) : hero?.location ? [hero.location] : []

  return (
    <div className="bio2">
      {/* 1 · Hero: the loop, a stack of short facts, the statement cut out of a white band */}
      {/* The loop stays pinned to the screen; the title band and the panels scroll up over it.
          The wrapper ends after the panels, so the pinned video never reaches the press section or the footer. */}
      <div className="bio2-stack">
        <div className={`bio2-hero-media${bio?.coverDots === false ? '' : ' has-dots'}`} aria-hidden="true">
          <BioHeroVideo className="bio2-hero-video" wide={coverFile(bio?.cover)} tall={coverFile(bio?.coverMobile)} />
        </div>
        <section className="bio2-hero" aria-label={bio?.heading || t.nav.bio}>
          {facts.length > 0 && (
            <ul className="bio2-facts">
              {facts.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          )}
          <div className="bio2-hero-bar">
            <span>[ {t.scroll} ]</span>
            <span>[ {bio?.heading || t.nav.bio} ]</span>
          </div>
          <h1 className="bio2-knockout">
            <Stars text={statement} />
          </h1>
        </section>

        {/* 2 · White panels */}
        <div className="bio2-panels">
          <article className="bio2-panel bio2-panel-intro">
            <Squares />
            {paras[0] && (
              <p className="bio2-sub" data-reveal>
                {paras[0]}
              </p>
            )}
            {bio?.image && (
              <div className="bio2-photo" data-reveal>
                <Pic m={bio.image} sizes="(min-width: 900px) 50vw, 100vw" />
              </div>
            )}
            {paras[2] && <p className="bio2-small">{paras[2]}</p>}
          </article>

          <article className="bio2-panel bio2-panel-center">
            <Squares />
            <p className="bio2-tag">( {t.nav.bio} )</p>
            <div className="bio2-center">
              {paras[1] && (
                <p className="bio2-big" data-reveal>
                  {paras[1]}
                </p>
              )}
              {!!stats.length && (
                <dl className="bio2-stats" data-reveal>
                  {stats.map((s) => (
                    <div key={s.id}>
                      <dt>{s.value}</dt>
                      <dd>{s.label}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {socials.length > 0 && (
              <ul className="bio2-socials">
                {socials.map(([k, url]) => (
                  <li key={k}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={socialIcons[k]}
                    >
                      <SocialIcon name={k} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </article>

          {!!artists.length && (
            <article className="bio2-panel bio2-panel-list">
              <Squares />
              <h2 className="bio2-label">
                {lineup?.heading} ({pad(artists.length)}+)
              </h2>
              <ol className="bio2-list">
                {artists.map((a, i) => (
                  <li key={a.id}>
                    <span className="bio2-n">{pad(i + 1)}</span>
                    <span className="bio2-name">{a.name}</span>
                    {a.country && <span className="bio2-meta">{a.country}</span>}
                  </li>
                ))}
              </ol>
            </article>
          )}

          {!!sets.length && (
            <article className="bio2-panel bio2-panel-music" id="music">
              <Squares />
              <h2 className="bio2-label">{music?.heading || t.listen}</h2>
              <SetsGallery sets={sets} labels={{ play: t.setPlay }} />
              <div className="bio2-platforms">
                {socials
                  .filter(([k]) => k !== 'instagram')
                  .map(([k, url]) => (
                    <a key={k} href={url} target="_blank" rel="noopener noreferrer">
                      [ {socialIcons[k]} ]
                    </a>
                  ))}
              </div>
            </article>
          )}
        </div>
      </div>

      <CareerPanels home={home} t={t} />

      {/* 3 · Press on dark, cards that slide sideways on the phone */}
      {!!press?.items?.length && (
        <section className="bio2-press">
          <div className="bio2-press-head">
            <h2 className="bio2-press-title">{press.heading}</h2>
            <span className="bio2-count">({pad(press.items.length)})</span>
          </div>
          <div className="bio2-cards">
            {press.items.map((item, i) => {
              const inner = (
                <>
                  <div className="bio2-card-img">
                    <Pic m={item.image} sizes="(min-width: 900px) 40vw, 85vw" />
                  </div>
                  <div className="bio2-card-body">
                    <p className="bio2-card-top">
                      <span>{item.outlet}</span>
                      <span>[ {pad(i + 1)} ]</span>
                    </p>
                    {item.title && <h3 className="bio2-card-title">{item.title}</h3>}
                    {item.url && <span className="bio2-card-link">[ {t.readMore} ↗ ]</span>}
                  </div>
                </>
              )
              return item.url ? (
                <a
                  key={item.id}
                  className="bio2-card"
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {inner}
                </a>
              ) : (
                <div key={item.id} className="bio2-card">
                  {inner}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* 4 · Closing screen: the loop again, leading to booking */}
      <BookingClose home={home} site={site} t={t} locale={locale} />
    </div>
  )
}

// Closing screen shared by the inner pages: the loop, the booking line, a CTA and the mail.
export function BookingClose({ home, site, t, locale }: P) {
  const closing = home.screens?.booking || t.bookingStatement
  return (
    <section className="bio2-close">
      <LoopVideo className="bio2-close-video" />
      <div className="bio2-close-shade" aria-hidden="true" />
      <div className="bio2-close-body">
        <p className="bio2-close-tag">( {t.nav.booking} )</p>
        <h2 className="bio2-close-title">
          <Stars text={closing} />
        </h2>
        <div className="bio2-close-actions">
          <a className="bio2-close-cta" href={`/${locale}#booking`}>
            [ {t.bookNow} ↗ ]
          </a>
          {site.contactEmail && (
            <a className="bio2-close-mail" href={`mailto:${site.contactEmail}`}>
              {site.contactEmail}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
