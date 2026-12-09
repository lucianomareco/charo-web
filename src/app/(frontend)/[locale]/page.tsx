import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { Motion } from '@/components/Motion'
import { Reel } from '@/components/Reel'
import { YouTube } from '@/components/YouTube'
import { Reveal } from '@/components/Reveal'
import { SocialIcon } from '@/components/SocialIcon'
import { Splash } from '@/components/Splash'
import { footerLinks, navLinks, Pic, socialIcons, socialsOf, Stars } from '@/components/sections'
import { getContent, media, paragraphs, youtubeId } from '@/lib/content'
import { isLocale, ui } from '@/lib/i18n'
import { INTRO_SEEN_KEY } from '@/lib/intro'
import { pageHref } from '@/lib/pages'

export const revalidate = 3600

// The home is six full screens, ordered for whoever books her (hotels, private
// events, brands): hero, bio, listen, trusted by, The Zodiac Ritual, booking.
// Screen 2 rises over the pinned hero; the rest scroll normally.
// The gallery has its own page, linked from the footer.
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = ui[locale]
  const { home, site } = await getContent(locale)
  const { hero, bio, residencies, career, lineup, contact, screens, music, production } = home

  const socials = socialsOf(site)
  const logoUrl = media(site.logo)?.url || '/charo-logo.png'
  const intro = home.intro
  const artists = lineup?.artists || []
  const named = (items?: { name: string; place?: string | null }[] | null) =>
    (items || []).map((v) => (v.place ? `${v.name} — ${v.place}` : v.name))
  const introLeft = [...named(residencies?.venues), ...named(career?.shows)]
  const introRight = [...named(career?.hotels), ...artists.map((a) => (a.country ? `${a.name} — ${a.country}` : a.name))]
  const links = navLinks(locale, t, true)
  const bioParas = paragraphs(bio?.body)
  type Credit = { name: string; place?: string | null }
  const lists = [
    { key: 'residencies', label: t.counts.residencies, items: (residencies?.venues || []) as Credit[], max: 4 },
    { key: 'hotels', label: t.counts.hotels, items: (career?.hotels || []) as Credit[], max: 5 },
    {
      key: 'brands',
      label: t.counts.brands,
      items: (career?.brands || []).map((b) => ({ name: b.name, place: b.detail })) as Credit[],
      max: 4,
    },
  ].filter((l) => l.items.length)
  const careerHref = pageHref(locale, 'career')
  const zodiacHref = pageHref(locale, 'zodiac')
  const editions = (production?.editions || []).filter((e) => media(e.image))
  const zodiacImage = screens?.zodiacImage || editions[0]?.image
  const ytId = youtubeId(music?.youtubeUrl)
  const listenLinks = socials.filter(([k]) => k !== 'instagram')
  const footer = footerLinks(locale, t)
  const videoUrl = media(hero?.video)?.url
  const posterUrl = media(hero?.poster)?.sizes?.large?.url || media(hero?.poster)?.url

  return (
    <>
      {intro?.enabled !== false && (
        <>
          <script
            dangerouslySetInnerHTML={{
              __html: `try{var d=document.documentElement;d.classList.add(localStorage.getItem('${INTRO_SEEN_KEY}')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches?'intro-skip':'intro-active')}catch(e){}`,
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
      <Header locale={locale} t={t} logoUrl={logoUrl} links={links} altHref={`/${locale === 'es' ? 'en' : 'es'}`} bookingHref="#booking" />
      <Motion />
      <Reveal />

      <div className="stage">
        <div className="stage-inner">
          {/* The hero stays put while screen 2 slides over it; from there on
              the screens simply follow one another. */}
          <div className="stack-pair">
          {/* 1 · HERO */}
          <div className="screen screen-hero" id="inicio">
            <Hero
              t={t}
              videoUrl={videoUrl}
              layeredUrl={media(hero?.layeredVideo)?.url}
              posterUrl={posterUrl}
              logoUrl={logoUrl}
              links={links.slice(0, 4)}
            />
          </div>

          {/* 2 · BIO — laid out like productionportugal.com's second screen:
              big copy up top, a bracketed link band, the statement bottom-right. */}
          <section className="screen screen-charo" id="charo" aria-label={t.screenBio}>
            <div className="screen-body charo-body">
              <div className="charo-top">
                {bioParas.slice(0, 2).map((p, i) => (
                  <p key={i} className={`charo-lead${i ? ' charo-lead-2' : ''}`} data-in style={{ ['--i' as string]: i }}>
                    {p}
                  </p>
                ))}
                {!!bio?.stats?.length && (
                  <p className="charo-stats" data-in style={{ ['--i' as string]: 2 }}>
                    {bio.stats.map((s) => `${s.value} ${s.label}`).join(' · ')}
                  </p>
                )}
                {socials.length > 0 && (
                  <ul className="charo-band" data-in style={{ ['--i' as string]: 3 }}>
                    {socials.map(([k, url]) => (
                      <li key={k}>
                        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={socialIcons[k]}>
                          <SocialIcon name={k} />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="charo-bottom">
                <h2 className="screen-statement">
                  <Stars text={screens?.charo || t.charoStatement} />
                </h2>
                <div className="charo-foot" data-in>
                  {bioParas[2] && <p className="charo-note">{bioParas[2]}</p>}
                  <a className="charo-cta" href={pageHref(locale, 'bio')}>
                    [ {t.fullBio} ]
                  </a>
                </div>
              </div>
            </div>
          </section>

          </div>

          {/* 3 · LISTEN: the first thing a booker wants is to hear her. */}
          {(ytId || listenLinks.length > 0) && (
            <section className="screen screen-listen" id="escucha" aria-label={music?.heading || t.listen}>
              <div className="screen-body listen-body">
                <p className="screen-tag" data-in>
                  ( {music?.heading || t.listen} )
                </p>
                <h2 className="screen-statement">
                  <Stars text={screens?.listen || t.listenStatement} />
                </h2>
                {ytId && (
                  <div className="listen-player" data-in>
                    <YouTube id={ytId} title={`CHARO · ${music?.heading || t.listen}`} />
                  </div>
                )}
                {listenLinks.length > 0 && (
                  <div className="listen-links" data-in>
                    {listenLinks.map(([k, url]) => (
                      <a key={k} href={url} target="_blank" rel="noopener noreferrer">
                        [ {socialIcons[k]} ↗ ]
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 4 · TRUSTED BY: residencies, hotels and brands — the social proof. */}
          <section className="screen screen-career" id="trayectoria" aria-label={t.trusted}>
            <p className="screen-tag career-tag" data-in>
              ( {t.trusted} )
            </p>
            <div className="screen-body career-body">
              {lists.map((l, li) => (
                <div key={l.key} className={`credit credit-${li + 1}`} data-in style={{ ['--i' as string]: li }}>
                  <h3 className="credit-head">
                    {l.label} <sup>({String(l.items.length).padStart(2, '0')})</sup>
                  </h3>
                  <ol>
                    {l.items.slice(0, l.max).map((v, i) => (
                      <li key={i}>
                        <span className="credit-n">{String(i + 1).padStart(2, '0')}</span>
                        <span className="credit-name">{v.name}</span>
                        {v.place && <span className="credit-place">{v.place}</span>}
                      </li>
                    ))}
                  </ol>
                  <a className="credit-more" href={careerHref}>
                    {l.items.length > l.max ? `+${l.items.length - l.max} ${t.more}` : t.seeMore} →
                  </a>
                </div>
              ))}
            </div>
          </section>

          {/* 5 · THE ZODIAC RITUAL: her own event series, what sets her apart. */}
          {(editions.length > 0 || production?.heading) && (
            <section className="screen screen-scene screen-zodiac" id="zodiac" aria-label={t.cards.zodiac}>
              {zodiacImage && (
                <div className="scene-photo" aria-hidden="true">
                  <Pic m={zodiacImage} sizes="100vw" />
                </div>
              )}
              <div className="screen-shade scene-shade" aria-hidden="true" />
              <div className="screen-body scene-body">
                <h2 className="screen-statement">
                  <a href={zodiacHref}>
                    <Stars text={screens?.zodiac || t.zodiacStatement} />
                  </a>
                </h2>
                <div className="scene-bottom">
                  <a className="scene-cta" href={zodiacHref} data-in>
                    [ {t.zodiacCta} ]
                  </a>
                  {editions.length > 0 && (
                    <div className="reel-wrap" data-in>
                      <Reel>
                        {[0, 1].map((k) =>
                          editions.map((e) => (
                            <a
                              key={`${k}-${e.id}`}
                              className="reel-card zodiac-card"
                              href={zodiacHref}
                              draggable={false}
                              aria-hidden={k === 1 || undefined}
                              tabIndex={k === 1 ? -1 : undefined}
                            >
                              <Pic m={e.image} sizes="(min-width: 900px) 18vw, 50vw" />
                              <span className="zodiac-card-cap">
                                <strong>{e.sign}</strong>
                                {e.venue && <span>{e.venue}</span>}
                              </span>
                            </a>
                          )),
                        )}
                      </Reel>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* 6 · BOOKING */}
          <section className="screen screen-booking" id="booking" aria-label={t.screenBooking}>
            {videoUrl && (
              <video className="screen-video" src={videoUrl} poster={posterUrl || undefined} autoPlay muted loop playsInline preload="none" aria-hidden="true" />
            )}
            <div className="screen-shade" aria-hidden="true" />
            <div className="screen-body">
              <h2 className="screen-statement">
                <Stars text={screens?.booking || t.bookingStatement} />
              </h2>
              {contact?.body && (
                <p className="screen-text" data-in>
                  {contact.body}
                </p>
              )}
              <a className="screen-mail" href={`mailto:${site.contactEmail}`} data-in>
                {site.contactEmail}
              </a>
              <div className="screen-foot" data-in>
                <ul className="screen-socials">
                  {socials.map(([k, url]) => (
                    <li key={k}>
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {socialIcons[k]}
                      </a>
                    </li>
                  ))}
                </ul>
                <nav className="screen-nav" aria-label="Footer">
                  {footer.map((l) => (
                    <a key={l.href} href={l.href}>
                      {l.label}
                    </a>
                  ))}
                </nav>
                <p className="screen-copy">
                  © {new Date().getFullYear()} CHARO · {t.rights}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
