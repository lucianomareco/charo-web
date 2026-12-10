import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { Header } from '@/components/Header'
import { Motion } from '@/components/Motion'
import { PhotoStack } from '@/components/PhotoStack'
import { Reveal } from '@/components/Reveal'
import { BioPage } from '@/components/BioPage'
import { ZodiacPage } from '@/components/ZodiacPage'
import {
  footerLinks,
  navLinks,
  Pic,
  socialIcons,
  socialsOf,
} from '@/components/sections'
import { withTexts } from '@/lib/texts'
import { getContent, media } from '@/lib/content'
import { isLocale, locales, ui } from '@/lib/i18n'
import { careerHref, keyFromSlug, oldCareerSlugs, pageHref, pageKeys, slugOf, type PageKey } from '@/lib/pages'

export const revalidate = 3600

export const generateStaticParams = () => locales.flatMap((locale) => pageKeys.map((k) => ({ locale, slug: slugOf(locale, k) })))

type Params = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const key = keyFromSlug(locale, slug)
  if (!key) return {}
  const { site } = await getContent(locale)
  return { title: `${withTexts(ui[locale], site.texts).nav[key]} · CHARO` }
}

// Detail pages reached from the home screens (and the menu).
export default async function DetailPage({ params }: Params) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  // The career page now lives inside the bio.
  if (slug === oldCareerSlugs[locale]) permanentRedirect(careerHref(locale))
  const key = keyFromSlug(locale, slug)
  if (!key) notFound()
  const { home, site } = await getContent(locale)
  // Built-in labels, with the ones edited in the admin on top.
  const t = withTexts(ui[locale], site.texts)
  const p = { home, site, t }
  const other = locale === 'es' ? 'en' : 'es'
  const next: PageKey = pageKeys[(pageKeys.indexOf(key) + 1) % pageKeys.length]
  const socials = socialsOf(site)

  // The gallery is only the photos, full width, stacking as you scroll.
  if (key === 'gallery') {
    const images = (home.gallery?.images || []).map(media).filter((m): m is NonNullable<typeof m> => !!m)
    return (
      <>
        <Motion />
        <a className="photo-back" href={`/${locale}#galeria`}>
          <span aria-hidden>←</span> {t.backShort}
        </a>
        <main className="photos" aria-label={t.nav.gallery}>
          <PhotoStack>
            {images.map((img, i) => (
              <figure key={img.id} className="photo">
                <Pic m={img} sizes="100vw" eager={i < 2} />
              </figure>
            ))}
          </PhotoStack>
        </main>
      </>
    )
  }

  return (
    <>
      <Header
        locale={locale}
        t={t}
        logoUrl={media(site.logo)?.url || '/charo-logo.png'}
        links={navLinks(locale, t, false)}
        altHref={pageHref(other, key)}
        bookingHref={`/${locale}#booking`}
        socials={socials}
      />
      <Motion />
      <Reveal />

      <main className={`detail detail-${key}`}>
        {key !== 'bio' && key !== 'zodiac' && (
          <a className="detail-back" href={`/${locale}`}>
            <span aria-hidden>←</span> {t.back}
          </a>
        )}

        {key === 'bio' && <BioPage {...p} locale={locale} />}
        {key === 'zodiac' && <ZodiacPage {...p} locale={locale} />}

        <nav className="detail-next" aria-label={t.next}>
          <a className="detail-next-link" href={pageHref(locale, next)}>
            <span className="detail-next-title">
              {t.nav[next]} <span aria-hidden>→</span>
            </span>
          </a>
          <a className="detail-booking" href={`/${locale}#booking`}>
            {t.nav.booking} <span aria-hidden>↗</span>
          </a>
        </nav>
      </main>

      <footer className="footer">
        <span>
          © {new Date().getFullYear()} CHARO · {t.rights}
        </span>
        <nav className="footer-socials" aria-label="Footer">
          {footerLinks(locale, t).map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <span className="footer-socials">
          {socials.map(([k, url]) => (
            <a key={k} href={url} target="_blank" rel="noopener noreferrer">
              {socialIcons[k]}
            </a>
          ))}
        </span>
      </footer>
    </>
  )
}
