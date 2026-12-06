import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { Motion } from '@/components/Motion'
import { Reveal } from '@/components/Reveal'
import { Splash } from '@/components/Splash'
import { navLinks, Pic, socialIcons, socialsOf, Stars } from '@/components/sections'
import { getContent, media, paragraphs } from '@/lib/content'
import { isLocale, ui } from '@/lib/i18n'
import { INTRO_SEEN_KEY } from '@/lib/intro'
import { pageHref } from '@/lib/pages'

export const revalidate = 3600

// The home is four full screens (after productionportugal.com): hero, bio,
// career and booking. Motion pins them and plays the hand-overs: screen 2
// rises over the hero, screen 3 slides in from the right, screen 4 rises.
// Each screen links to its detail page.
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = ui[locale]
  const { home, site } = await getContent(locale)
  const { hero, bio, residencies, career, lineup, contact, screens } = home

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
    { key: 'shows', label: t.counts.shows, items: (career?.shows || []) as Credit[], max: 6 },
    { key: 'hotels', label: t.counts.hotels, items: (career?.hotels || []) as Credit[], max: 6 },
    {
      key: 'brands',
      label: t.counts.brands,
      items: (career?.brands || []).map((b) => ({ name: b.name, place: b.detail })) as Credit[],
      max: 4,
    },
  ].filter((l) => l.items.length)
  const totalPlaces = lists.reduce((n, l) => n + l.items.length, 0)
  const sceneLinks = [
    { href: pageHref(locale, 'career'), label: t.cards.career, short: t.nav.career },
    { href: pageHref(locale, 'zodiac'), label: t.cards.zodiac, short: t.nav.zodiac },
    { href: pageHref(locale, 'gallery'), label: t.cards.gallery, short: t.nav.gallery },
  ]
  const sceneImage = screens?.sceneImage || bio?.image
  const videoUrl = media(hero?.video)?.url
  const posterUrl = media(hero?.poster)?.sizes?.large?.url || media(hero?.poster)?.url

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
      <Header locale={locale} t={t} logoUrl={logoUrl} links={links} altHref={`/${locale === 'es' ? 'en' : 'es'}`} bookingHref="#booking" />
      <Motion />
      <Reveal />

      <div className="stage">
        <div className="stage-inner">
          {/* 1 · HERO */}
          <div className="screen screen-hero" id="inicio">
            <Hero
              t={t}
              videoUrl={videoUrl}
              layeredUrl={media(hero?.layeredVideo)?.url}
              posterUrl={posterUrl}
              logoUrl={logoUrl}
              socials={socials}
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
                        <a href={url} target="_blank" rel="noopener noreferrer">
                          [{socialIcons[k]}]
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="charo-bottom">
                <h2 className="screen-statement">
                  {bio?.image && (
                    <span className="screen-chip" aria-hidden="true">
                      <Pic m={bio.image} sizes="120px" />
                    </span>
                  )}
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

          {/* 3 · CAREER (enters from the side) — over the portrait, set like
              productionportugal.com's "We bring" screen: statement, a ruled
              hook line, then numbered credit lists like a tracklist. */}
          <section className="screen screen-scene" id="escena" aria-label={t.screenScene}>
            {sceneImage && (
              <div className="scene-photo" aria-hidden="true">
                <Pic m={sceneImage} sizes="100vw" />
              </div>
            )}
            <div className="screen-shade scene-shade" aria-hidden="true" />
            <div className="screen-body scene-body">
              <div className="scene-top">
                <h2 className="screen-statement">
                  <Stars text={screens?.scene || t.sceneStatement} />
                </h2>
              </div>
              <div className="scene-bottom">
                <p className="scene-hook" data-in>
                  <span>
                    {totalPlaces}+ {t.places}
                  </span>
                  <span className="scene-rule" aria-hidden="true" />
                  <span>{t.sceneWhere}</span>
                </p>
                <div className="scene-lists">
                  {lists.map((l, li) => (
                    <div key={l.key} className={`scene-list scene-list-${l.key}`} data-in style={{ ['--i' as string]: li }}>
                      <p className="scene-list-head">
                        {l.label} <sup>({String(l.items.length).padStart(2, '0')})</sup>
                      </p>
                      <ol>
                        {l.items.slice(0, l.max).map((v, i) => (
                          <li key={i}>
                            <span className="scene-n">{String(i + 1).padStart(2, '0')}</span>
                            <span className="scene-name">{v.name}</span>
                            {v.place && <span className="scene-place">{v.place}</span>}
                          </li>
                        ))}
                        {l.items.length > l.max && (
                          <li className="scene-more">
                            <span className="scene-n">+{l.items.length - l.max}</span>
                            <a href={pageHref(locale, 'career')}>{t.more}</a>
                          </li>
                        )}
                      </ol>
                    </div>
                  ))}
                </div>
                <nav className="scene-links" aria-label={t.screenScene} data-in>
                  {sceneLinks.map((c) => (
                    <a key={c.href} href={c.href}>
                      [ <span className="scene-link-long">{c.label}</span>
                      <span className="scene-link-short">{c.short}</span> ]
                    </a>
                  ))}
                </nav>
              </div>
            </div>
          </section>

          {/* 4 · BOOKING */}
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
                  {links.slice(0, 4).map((l) => (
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
