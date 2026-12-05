import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { Motion } from '@/components/Motion'
import { Reveal } from '@/components/Reveal'
import { Splash } from '@/components/Splash'
import { YouTube } from '@/components/YouTube'
import { getContent, media, paragraphs, youtubeId, type MediaRef } from '@/lib/content'
import { isLocale, ui } from '@/lib/i18n'
import { INTRO_SEEN_KEY } from '@/lib/intro'

export const revalidate = 3600

function Pic({ m, className, sizes = '100vw' }: { m: MediaRef; className?: string; sizes?: string }) {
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
      loading="lazy"
      decoding="async"
    />
  )
}

const socialIcons: Record<string, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  soundcloud: 'SoundCloud',
  spotify: 'Spotify',
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = ui[locale]
  const { home, site } = await getContent(locale)
  const { hero, bio, music, residencies, production, career, lineup, gallery, press, contact } = home

  const socials = Object.entries(site.socials || {}).filter(
    (e): e is [string, string] => typeof e[1] === 'string' && e[1].length > 0 && e[0] in socialIcons,
  )
  const ytId = youtubeId(music?.youtubeUrl)
  const artists = lineup?.artists || []
  const galleryImages = (gallery?.images || []).map(media).filter(Boolean)
  // Logo uploaded in the admin, or the bundled wordmark.
  const logoUrl = media(site.logo)?.url || '/charo-logo.png'
  const intro = home.intro
  // Intro lists: venues and shows on the left, hotels and artists on the right.
  const named = (items?: { name: string; place?: string | null }[] | null) =>
    (items || []).map((v) => (v.place ? `${v.name} — ${v.place}` : v.name))
  const introLeft = [...named(residencies?.venues), ...named(career?.shows)]
  const introRight = [...named(career?.hotels), ...artists.map((a) => (a.country ? `${a.name} — ${a.country}` : a.name))]

  return (
    <>
      {intro?.enabled !== false && (
        <>
          <script
            dangerouslySetInnerHTML={{
              __html: `try{var d=document.documentElement;d.classList.add(sessionStorage.getItem('${INTRO_SEEN_KEY}')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches?'intro-skip':'intro-active')}catch(e){}`,
            }}
          />
          <noscript>
            <style>{'.splash{display:none}'}</style>
          </noscript>
          <Splash
            statement={intro?.statement || t.introStatement}
            left={introLeft}
            right={introRight}
            tapLabel={t.introTap}
            skipLabel={t.introSkip}
          />
        </>
      )}
      {/* Arriving from a language switch: keep the pink curtain up until Motion reveals. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{sessionStorage.getItem('charo-curtain')==='1'&&document.documentElement.classList.add('curtain-enter')}catch(e){}`,
        }}
      />
      <Header locale={locale} t={t} logoUrl={logoUrl} />
      <Motion />
      <Reveal />

      <Hero
        t={t}
        videoUrl={media(hero?.video)?.url}
        layeredUrl={media(hero?.layeredVideo)?.url}
        posterUrl={media(hero?.poster)?.sizes?.large?.url || media(hero?.poster)?.url}
        logoUrl={logoUrl}
        socials={socials}
      />

      <main>
        {/* BIO */}
        <section id="bio" className="section bio">
          <div className="bio-media" data-reveal>
            <Pic m={bio?.image} sizes="(min-width: 900px) 45vw, 100vw" />
          </div>
          <div className="bio-text">
            <h2 className="section-title">
              {bio?.heading}
            </h2>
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

        {/* ARTISTS MARQUEE */}
        {artists.length > 0 && (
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
        )}

        {/* MUSIC */}
        {(ytId || music?.soundcloudUrl || site.socials?.spotify) && (
          <section id="music" className="section music">
            <h2 className="section-title">
              {music?.heading}
            </h2>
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
        )}

        {/* RESIDENCIES */}
        <section className="residencies">
          <div className="residencies-media">
            <Pic m={residencies?.image} />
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

        {/* PRODUCTION / ZODIAC */}
        <section id="production" className="section production">
          <div className="production-head">
            <h2 className="section-title">
              {production?.heading}
            </h2>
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

        {/* CAREER */}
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

        {/* GALLERY */}
        {galleryImages.length > 0 && (
          <section id="gallery" className="section gallery">
            <h2 className="section-title">
              {gallery?.heading}
            </h2>
            <div className="gallery-grid">
              {galleryImages.map((img, i) => (
                <figure key={img!.id} data-reveal style={{ transitionDelay: `${(i % 3) * 0.08}s` }}>
                  <Pic m={img} sizes="(min-width: 900px) 33vw, 50vw" />
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* PRESS */}
        {!!press?.items?.length && (
          <section className="section press">
            <h2 className="section-title">
              {press.heading}
            </h2>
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
        )}

        {/* CONTACT */}
        <section id="contact" className="contact">
          <p className="eyebrow" data-reveal>
            {contact?.heading}
          </p>
          {contact?.body && (
            <p className="contact-body" data-reveal>
              {contact.body}
            </p>
          )}
          <a className="contact-mail" href={`mailto:${site.contactEmail}`} data-reveal>
            {site.contactEmail}
          </a>
          <ul className="socials" data-reveal>
            {socials.map(([k, url]) => (
              <li key={k}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {socialIcons[k]}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="footer">
        <span>
          © {new Date().getFullYear()} CHARO · {t.rights}
        </span>
        <a href="#top">↑</a>
      </footer>
    </>
  )
}
