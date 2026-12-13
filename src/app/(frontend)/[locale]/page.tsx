import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { LazyVideo } from '@/components/LazyVideo'
import { Motion } from '@/components/Motion'
import { Reel } from '@/components/Reel'
import { Reveal } from '@/components/Reveal'
import { SocialIcon } from '@/components/SocialIcon'
import { Splash } from '@/components/Splash'
import { footerLinks, navLinks, Pic, socialIcons, socialsOf, Stars } from '@/components/sections'
import { withTexts } from '@/lib/texts'
import { getContent, media } from '@/lib/content'
import { isLocale, ui } from '@/lib/i18n'
import { careerHref as careerLink, pageHref } from '@/lib/pages'

export const revalidate = 3600

// The home is six full screens, ordered for whoever books her (hotels, private
// events, brands): hero, bio, listen, trusted by, The Zodiac Ritual, booking.
// Screen 2 rises over the pinned hero; the rest scroll normally.
// The gallery has its own page, linked from the footer.
// Full-screen landscape photos: on a portrait phone they are cropped to the
// screen height, so the browser needs a file ~1.5× the height wide, not 100vw.
const COVER_SIZES = '(orientation: portrait) 150vh, 100vw'

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const { home, site } = await getContent(locale)
  // Built-in labels, with the ones edited in the admin on top.
  const t = withTexts(ui[locale], site.texts)
  const { hero, bio, residencies, career, lineup, contact, screens, production } = home

  const socials = socialsOf(site)
  const logoUrl = media(site.logo)?.url || '/charo-logo.png'
  const intro = home.intro
  const artists = lineup?.artists || []
  const named = (items?: { name: string; place?: string | null }[] | null) =>
    (items || []).map((v) => (v.place ? `${v.name} — ${v.place}` : v.name))
  const introLeft = [...named(residencies?.venues), ...named(career?.shows)]
  const introRight = [...named(career?.hotels), ...artists.map((a) => (a.country ? `${a.name} — ${a.country}` : a.name))]
  const links = navLinks(locale, t, true)
  // Shared the stage: the artists split in two rows (the first gets the extra one).
  const stageHeading = lineup?.heading || t.sharedStage
  const half = Math.ceil(artists.length / 2)
  const stageRows = [artists.slice(0, half), artists.slice(half)].filter((r) => r.length)
  const careerHref = careerLink(locale)
  const zodiacHref = pageHref(locale, 'zodiac')
  // The Zodiac screen's reel shows the Zodiac gallery (photos and videos).
  const zodiacGallery = (production?.orbit || []).map(media).filter((m): m is NonNullable<typeof m> => !!m?.url)
  const listenImage = screens?.sceneImage
  const footer = footerLinks(locale, t)
  const videoUrl = media(hero?.video)?.url
  const posterUrl = media(hero?.poster)?.sizes?.large?.url || media(hero?.poster)?.url

  return (
    <>
      {intro?.enabled !== false && (
        <>
          {/* The class that hides the page under the intro is set by the script in the layout. */}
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
      <Header locale={locale} t={t} logoUrl={logoUrl} links={links} altHref={`/${locale === 'es' ? 'en' : 'es'}`} bookingHref="#booking" socials={socials} />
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
              socials={socials}
            />
          </div>

          {/* 2 · BIO — laid out like productionportugal.com's second screen:
              big copy up top, a bracketed link band, the statement bottom-right. */}
          {/* The hold gives screen 2 room to stay still (CSS sticky) while its
              copy plays out; see Motion.tsx › setupStage. */}
          <div className="screen-hold hold-charo">
          <section className="screen screen-charo" id="charo" aria-label={t.screenBio}>
            <div className="screen-body charo-body">
              <div className="charo-top">
                {/* A teaser: the full story lives on the bio page. */}
                <p className="charo-lead" data-in style={{ ['--i' as string]: 0 }}>
                  {t.bioLead}
                </p>
                {!!bio?.stats?.length && (
                  <p className="charo-stats" data-in style={{ ['--i' as string]: 2 }}>
                    {bio.stats.map((s) => `${s.value} ${s.label}`).join(' · ')}
                  </p>
                )}
              </div>
              {socials.length > 0 && (
                <ul className="charo-platforms" aria-label={t.followHer}>
                  {socials.map(([k, url], i) => (
                    <li key={k} data-in style={{ ['--i' as string]: 3 + i }}>
                      <a className={`platform platform-${k}`} href={url} target="_blank" rel="noopener noreferrer">
                        <SocialIcon name={k} />
                        <span className="platform-text">
                          <span className="platform-name">{socialIcons[k]}</span>
                          <span className="platform-note">{t.platforms[k as keyof typeof t.platforms]}</span>
                        </span>
                        <span className="platform-arrow" aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <div className="charo-bottom">
                <h2 className="screen-statement">
                  <Stars text={screens?.charo || t.charoStatement} />
                </h2>
                <div className="charo-foot" data-in>
                  <a className="charo-cta" href={pageHref(locale, 'bio')}>
                    [ {t.fullBio} ]
                  </a>
                </div>
              </div>
            </div>
          </section>
          </div>

          </div>

          {/* 3 · SHARED THE STAGE: the artists she played alongside (Home › lineup in
              the admin), in two rows drifting in opposite directions over the orange portrait. */}
          <section className="screen screen-career" id="trayectoria" aria-label={stageHeading}>
            {listenImage && (
              <div className="scene-photo career-photo" aria-hidden="true">
                <Pic m={listenImage} sizes={COVER_SIZES} />
              </div>
            )}
            <div className="screen-shade career-shade" aria-hidden="true" />
            <div className="screen-body career-body stage-body">
              {artists.length > 0 && (
                <div className="stage" data-in>
                  <h3 className="credit-head stage-head">
                    {stageHeading} <sup>({String(artists.length).padStart(2, '0')})</sup>
                  </h3>
                  <ul className="sr-only">
                    {artists.map((a, i) => (
                      <li key={i}>{a.country ? `${a.name} (${a.country})` : a.name}</li>
                    ))}
                  </ul>
                  {stageRows.map((row, r) => (
                    <div key={r} className={`stage-row stage-row-${r + 1}`} aria-hidden="true">
                      <div className="stage-track">
                        {[0, 1].map((copy) => (
                          <ul key={copy}>
                            {row.map((a, i) => (
                              <li key={i}>
                                {a.name}
                                {a.country && <small>{a.country}</small>}
                              </li>
                            ))}
                          </ul>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <a className="scene-cta stage-cta" href={careerHref} data-in>
                [ {t.careerCta} ]
              </a>
            </div>
          </section>

          {/* 5 · THE ZODIAC RITUAL: her own event series, on black between two photo screens. */}
          {(zodiacGallery.length > 0 || production?.heading) && (
            <section className="screen screen-scene screen-zodiac" id="zodiac" aria-label={t.cards.zodiac}>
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
                  {zodiacGallery.length > 0 && (
                    <div className="reel-wrap" data-in>
                      <Reel>
                        {[0, 1].map((k) =>
                          zodiacGallery.map((m, i) => (
                            <a
                              key={`${k}-${m.id}-${i}`}
                              className="reel-card"
                              href={zodiacHref}
                              draggable={false}
                              aria-hidden={k === 1 || undefined}
                              tabIndex={k === 1 ? -1 : undefined}
                            >
                              {m.mimeType?.startsWith('video/') ? (
                                <video src={m.url!} muted loop autoPlay playsInline preload="metadata" aria-hidden="true" />
                              ) : (
                                <Pic m={m} sizes="(min-width: 900px) 18vw, 50vw" />
                              )}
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
          <div className="screen-hold hold-booking">
          <section className="screen screen-booking" id="booking" aria-label={t.screenBooking}>
            {screens?.bookingImage ? (
              <>
                <div className="scene-photo booking-photo" aria-hidden="true">
                  <Pic m={screens.bookingImage} sizes={COVER_SIZES} />
                </div>
                {/* Layers: photo, the word, her shadow at half strength, then her on top. */}
                <h2 className="booking-word">{contact?.heading || t.nav.booking}</h2>
                {screens.bookingShadow && (
                  <div className="scene-photo booking-photo booking-cutout booking-shadow" aria-hidden="true">
                    <Pic m={screens.bookingShadow} sizes={COVER_SIZES} />
                  </div>
                )}
                {screens.bookingCutout && (
                  <div className="scene-photo booking-photo booking-cutout" aria-hidden="true">
                    <Pic m={screens.bookingCutout} sizes={COVER_SIZES} />
                  </div>
                )}
              </>
            ) : (
              videoUrl && <LazyVideo className="screen-video" src={videoUrl} poster={posterUrl || undefined} />
            )}
            <div className="screen-shade booking-shade" aria-hidden="true" />
            <div className="screen-body">
              {!screens?.bookingImage && <h2 className="booking-word">{contact?.heading || t.nav.booking}</h2>}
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
      </div>
    </>
  )
}
