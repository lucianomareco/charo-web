// Content sections shared by the detail pages (bio, career, zodiac, gallery).
import type { Home, Site } from '@/payload-types'
import { YouTube } from '@/components/YouTube'
import { media, paragraphs, youtubeId, type MediaRef } from '@/lib/content'
import type { Locale, UI } from '@/lib/i18n'
import { pageHref, pageKeys } from '@/lib/pages'

export function Pic({ m, className, sizes = '100vw', eager }: { m: MediaRef; className?: string; sizes?: string; eager?: boolean }) {
  const img = media(m)
  if (!img?.url) return null
  const srcSet = [
    img.sizes?.thumb?.url && `${img.sizes.thumb.url} ${img.sizes.thumb.width}w`,
    img.sizes?.large?.url && `${img.sizes.large.url} ${img.sizes.large.width}w`,
    img.width && `${img.url} ${img.width}w`,
  ]
    .filter(Boolean)
    .join(', ')
  return (
    <img
      className={className}
      src={img.sizes?.large?.url || img.url}
      srcSet={srcSet || undefined}
      sizes={sizes}
      alt={img.alt || ''}
      width={img.width || undefined}
      height={img.height || undefined}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

export const socialIcons: Record<string, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  soundcloud: 'SoundCloud',
  spotify: 'Spotify',
}

export const socialsOf = (site: Site) =>
  Object.entries(site.socials || {}).filter(
    (e): e is [string, string] => typeof e[1] === 'string' && e[1].length > 0 && e[0] in socialIcons,
  )

type P = { home: Home; site: Site; t: UI }

export function BioSection({ home }: P) {
  const { bio } = home
  return (
    <section id="bio" className="section bio">
      <div className="bio-media" data-reveal>
        <Pic m={bio?.image} sizes="(min-width: 900px) 45vw, 100vw" eager />
      </div>
      <div className="bio-text">
        <h2 className="section-title">{bio?.heading}</h2>
        {paragraphs(bio?.body).map((p, i) => (
          <p key={i} data-reveal>
            {p}
          </p>
        ))}
        {!!bio?.stats?.length && (
          <dl className="stats" data-reveal>
            {bio.stats.map((s) => (
              <div key={s.id}>
                <dt>{s.value}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  )
}

export function MarqueeSection({ home }: P) {
  const { lineup } = home
  const artists = lineup?.artists || []
  if (!artists.length) return null
  return (
    <section className="marquee" aria-label={lineup?.heading || undefined}>
      <p className="marquee-title">{lineup?.heading}</p>
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <ul key={k} aria-hidden={k === 1}>
            {artists.map((a) => (
              <li key={`${k}-${a.id}`}>
                {a.name}
                {a.country && <small>{a.country}</small>}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}

export function MusicSection({ home, site }: P) {
  const { music } = home
  const ytId = youtubeId(music?.youtubeUrl)
  const socials = socialsOf(site)
  if (!ytId && !music?.soundcloudUrl && !site.socials?.spotify) return null
  return (
    <section id="music" className="section music">
      <h2 className="section-title">{music?.heading}</h2>
      <div className="music-grid">
        {ytId && (
          <div data-reveal>
            <YouTube id={ytId} title={`CHARO · ${music?.heading || 'Set'}`} />
          </div>
        )}
        <div className="music-side" data-reveal>
          {music?.soundcloudUrl && (
            <iframe
              className="sc"
              title="SoundCloud"
              loading="lazy"
              allow="autoplay"
              src={`https://w.soundcloud.com/player/?url=${encodeURIComponent(music.soundcloudUrl)}&color=%23f7a823&hide_related=true&show_comments=false&visual=true`}
            />
          )}
          <div className="platforms">
            {socials
              .filter(([k]) => k !== 'instagram')
              .map(([k, url]) => (
                <a key={k} href={url} target="_blank" rel="noopener noreferrer">
                  {socialIcons[k]} <span aria-hidden>↗</span>
                </a>
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function ResidenciesSection({ home }: P) {
  const { residencies } = home
  return (
    <section className="residencies">
      <div className="residencies-media">
        <Pic m={residencies?.image} eager />
      </div>
      <div className="residencies-card" data-reveal>
        <h2 className="section-title">{residencies?.heading}</h2>
        {paragraphs(residencies?.body).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {!!residencies?.venues?.length && (
          <ul className="venue-list">
            {residencies.venues.map((v) => (
              <li key={v.id}>
                {v.name}
                {v.place && <span>{v.place}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export function ProductionSection({ home, t }: P) {
  const { production } = home
  return (
    <section id="production" className="section production">
      <div className="production-head">
        <h2 className="section-title">{production?.heading}</h2>
        <div className="production-body">
          {paragraphs(production?.body).map((p, i) => (
            <p key={i} data-reveal>
              {p}
            </p>
          ))}
          {production?.zodiacUrl && (
            <a className="btn" href={production.zodiacUrl} target="_blank" rel="noopener noreferrer" data-reveal>
              {t.followZodiac} ↗
            </a>
          )}
        </div>
      </div>
      {!!production?.editions?.length && (
        <>
          <p className="eyebrow" data-reveal>
            The Zodiac Ritual · {t.editions}
          </p>
          <div className="editions">
            {production.editions.map((e, i) => (
              <article key={e.id} className="edition" data-reveal style={{ transitionDelay: `${i * 0.1}s` }}>
                <Pic m={e.image} sizes="(min-width: 900px) 33vw, 100vw" />
                <div className="edition-caption">
                  <h3>{e.sign}</h3>
                  {e.venue && <p>{e.venue}</p>}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export function CareerSection({ home, t }: P) {
  const { career } = home
  return (
    <section id="career" className="section career">
      <div className="career-col" data-reveal>
        <h2 className="section-title small">{career?.heading || t.shows}</h2>
        <ul className="venue-list">
          {career?.shows?.map((v) => (
            <li key={v.id}>
              {v.name}
              {v.place && <span>{v.place}</span>}
            </li>
          ))}
        </ul>
      </div>
      <div className="career-col" data-reveal>
        <h2 className="section-title small">{career?.hotelsHeading || t.hotels}</h2>
        {career?.hotelsBody && <p className="muted">{career.hotelsBody}</p>}
        <ul className="venue-list">
          {career?.hotels?.map((v) => (
            <li key={v.id}>
              {v.name}
              {v.place && <span>{v.place}</span>}
            </li>
          ))}
        </ul>
      </div>
      <div className="career-col" data-reveal>
        <h2 className="section-title small">{career?.brandsHeading || t.brands}</h2>
        <ul className="brand-list">
          {career?.brands?.map((b) => (
            <li key={b.id}>
              <strong>{b.name}</strong>
              {b.detail && <span>{b.detail}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function GallerySection({ home }: P) {
  const { gallery } = home
  const images = (gallery?.images || []).map(media).filter(Boolean)
  if (!images.length) return null
  return (
    <section id="gallery" className="section gallery">
      <h2 className="section-title">{gallery?.heading}</h2>
      <div className="gallery-grid">
        {images.map((img, i) => (
          <figure key={img!.id} data-reveal style={{ transitionDelay: `${(i % 3) * 0.08}s` }}>
            <Pic m={img} sizes="(min-width: 900px) 33vw, 50vw" eager={i < 6} />
          </figure>
        ))}
      </div>
    </section>
  )
}

export function PressSection({ home, t }: P) {
  const { press } = home
  if (!press?.items?.length) return null
  return (
    <section className="section press">
      <h2 className="section-title">{press.heading}</h2>
      <div className="press-grid">
        {press.items.map((item) => {
          const inner = (
            <>
              <Pic m={item.image} sizes="(min-width: 900px) 30vw, 100vw" />
              <div>
                <p className="eyebrow">{item.outlet}</p>
                {item.title && <h3>{item.title}</h3>}
                {item.url && <span className="link">{t.readMore} ↗</span>}
              </div>
            </>
          )
          return item.url ? (
            <a key={item.id} className="press-card" href={item.url} target="_blank" rel="noopener noreferrer" data-reveal>
              {inner}
            </a>
          ) : (
            <div key={item.id} className="press-card" data-reveal>
              {inner}
            </div>
          )
        })}
      </div>
    </section>
  )
}

// "Música para *el atardecer*" -> text with <em> around the starred words.
export function Stars({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? <em key={i}>{part.slice(1, -1)}</em> : <span key={i}>{part}</span>,
      )}
    </>
  )
}

// Navigation shared by the home and the detail pages.
export function navLinks(locale: Locale, t: UI, onHome: boolean) {
  return [
    ...pageKeys.map((k) => ({ href: pageHref(locale, k), label: t.nav[k] })),
    { href: onHome ? '#booking' : `/${locale}#booking`, label: t.nav.booking },
  ]
}
