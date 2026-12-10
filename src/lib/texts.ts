// Interface texts editable from the admin (Ajustes generales → Textos), in
// Spanish and English. Each one overrides the built-in label of lib/i18n when
// it is filled in; left empty, the built-in label is used.
import type { UI } from './i18n'

type Group = 'nav' | 'home' | 'bio' | 'zodiac' | 'general'
export type TextField = { name: string; path: string; group: Group; label: { es: string; en: string }; long?: boolean }

const f = (name: string, path: string, group: Group, es: string, en: string, long?: boolean): TextField => ({
  name,
  path,
  group,
  label: { es, en },
  long,
})

export const textFields: TextField[] = [
  // Navigation and header
  f('navBio', 'nav.bio', 'nav', 'Menú · Bio', 'Menu · Bio'),
  f('navZodiac', 'nav.zodiac', 'nav', 'Menú · Zodiac', 'Menu · Zodiac'),
  f('navGallery', 'nav.gallery', 'nav', 'Menú · Galería', 'Menu · Gallery'),
  f('navBooking', 'nav.booking', 'nav', 'Menú · Booking', 'Menu · Booking'),
  f('home', 'home', 'nav', 'Menú del celu · Inicio', 'Phone menu · Home'),
  f('menu', 'menu', 'nav', 'Botón del menú (abrir)', 'Menu button (open)'),
  f('close', 'close', 'nav', 'Botón del menú (cerrar)', 'Menu button (close)'),
  f('musicOn', 'musicOn', 'nav', 'Botón de música · Escuchar', 'Music button · Play'),
  f('musicOff', 'musicOff', 'nav', 'Botón de música · Pausar', 'Music button · Pause'),
  f('introTap', 'introTap', 'nav', 'Intro · Tocá para escuchar', 'Intro · Tap to listen'),
  f('introSkip', 'introSkip', 'nav', 'Intro · Saltar intro', 'Intro · Skip intro'),
  // Home
  f('scroll', 'scroll', 'home', 'Indicador de scroll', 'Scroll cue'),
  f('bioLead', 'bioLead', 'home', 'Pantalla 2 · Frase de arriba', 'Screen 2 · Top line', true),
  f('followHer', 'followHer', 'home', 'Pantalla 2 · Redes (lectores de pantalla)', 'Screen 2 · Socials (screen readers)'),
  f('platformInstagram', 'platforms.instagram', 'home', 'Tarjeta Instagram', 'Instagram card'),
  f('platformYoutube', 'platforms.youtube', 'home', 'Tarjeta YouTube', 'YouTube card'),
  f('platformSoundcloud', 'platforms.soundcloud', 'home', 'Tarjeta SoundCloud', 'SoundCloud card'),
  f('platformSpotify', 'platforms.spotify', 'home', 'Tarjeta Spotify', 'Spotify card'),
  f('fullBio', 'fullBio', 'home', 'Pantalla 2 · Botón Leer bio', 'Screen 2 · Read bio button'),
  f('screenBio', 'screenBio', 'home', 'Pantalla 2 · Nombre (lectores de pantalla)', 'Screen 2 · Name (screen readers)'),
  f('trusted', 'trusted', 'home', 'Pantalla 3 · Nombre (lectores de pantalla)', 'Screen 3 · Name (screen readers)'),
  f('countsResidencies', 'counts.residencies', 'home', 'Pantalla 3 · Residencias', 'Screen 3 · Residencies'),
  f('countsHotels', 'counts.hotels', 'home', 'Pantalla 3 · Hoteles', 'Screen 3 · Hotels'),
  f('countsBrands', 'counts.brands', 'home', 'Pantalla 3 · Marcas', 'Screen 3 · Brands'),
  f('countsShows', 'counts.shows', 'home', 'Pantalla 3 · Presentaciones', 'Screen 3 · Shows'),
  f('seeMore', 'seeMore', 'home', 'Pantalla 3 · Ver más', 'Screen 3 · See more'),
  f('more', 'more', 'home', 'Pantalla 3 · "más" (en "+4 más")', 'Screen 3 · "more" (in "+4 more")'),
  f('careerCta', 'careerCta', 'home', 'Pantalla 3 · Botón Ver trayectoria (celu)', 'Screen 3 · See career button (phone)'),
  f('cardsZodiac', 'cards.zodiac', 'home', 'Pantalla Zodiac · Nombre (lectores de pantalla)', 'Zodiac screen · Name (screen readers)'),
  f('zodiacCta', 'zodiacCta', 'home', 'Pantalla Zodiac · Botón Ver ediciones', 'Zodiac screen · See editions button'),
  f('screenBooking', 'screenBooking', 'home', 'Booking · Nombre (lectores de pantalla)', 'Booking · Name (screen readers)'),
  // Bio page
  f('bioTitle', 'bioTitle', 'bio', 'Título recortado (*palabra* en fina)', 'Cut-out title (*word* in light)'),
  f('listen', 'listen', 'bio', 'Etiqueta Escuchá (si el bloque de música no tiene título)', 'Listen label (if the music block has no title)'),
  f('navCareer', 'nav.career', 'bio', 'Trayectoria (lectores de pantalla)', 'Career (screen readers)'),
  f('hotels', 'hotels', 'bio', 'Lista Hoteles (si no tiene título)', 'Hotels list (if untitled)'),
  f('shows', 'shows', 'bio', 'Lista Presentaciones (si no tiene título)', 'Shows list (if untitled)'),
  f('brands', 'brands', 'bio', 'Lista Marcas (si no tiene título)', 'Brands list (if untitled)'),
  f('readMore', 'readMore', 'bio', 'Prensa · Leer nota', 'Press · Read article'),
  f('setPlay', 'setPlay', 'bio', 'Sets · Botón reproducir (lectores de pantalla)', 'Sets · Play button (screen readers)'),
  f('setPrev', 'setPrev', 'bio', 'Sets · Flecha anterior (lectores de pantalla)', 'Sets · Previous arrow (screen readers)'),
  f('bookNow', 'bookNow', 'bio', 'Cierre · Botón Consultar fecha', 'Closing · Check a date button'),
  // Zodiac page
  f('zodiacTitle', 'zodiacTitle', 'zodiac', 'Título recortado (*palabra* en fina)', 'Cut-out title (*word* in light)'),
  f('editions', 'editions', 'zodiac', 'Ediciones', 'Editions'),
  f('followZodiac', 'followZodiac', 'zodiac', 'Botón Seguir a The Zodiac Ritual', 'Follow The Zodiac Ritual button'),
  // Every page
  f('back', 'back', 'general', 'Volver al inicio', 'Back home'),
  f('backShort', 'backShort', 'general', 'Volver (galería)', 'Back (gallery)'),
  f('next', 'next', 'general', 'Siguiente página (lectores de pantalla)', 'Next page (screen readers)'),
  f('rights', 'rights', 'general', 'Footer · Derechos reservados', 'Footer · All rights reserved'),
]

export const textGroups: Record<Group, { es: string; en: string }> = {
  nav: { es: 'Menú, música e intro', en: 'Menu, music and intro' },
  home: { es: 'Home', en: 'Home' },
  bio: { es: 'Página Bio', en: 'Bio page' },
  zodiac: { es: 'Página Zodiac', en: 'Zodiac page' },
  general: { es: 'Todas las páginas', en: 'Every page' },
}

// The built-in labels with whatever the admin filled in on top.
export function withTexts(base: UI, texts?: Record<string, unknown> | null): UI {
  const t = structuredClone(base) as Record<string, unknown>
  for (const field of textFields) {
    const value = texts?.[field.name]
    if (typeof value !== 'string' || !value.trim()) continue
    const keys = field.path.split('.')
    let node = t
    for (const k of keys.slice(0, -1)) node = node[k] as Record<string, unknown>
    node[keys[keys.length - 1]] = value.trim()
  }
  return t as UI
}
