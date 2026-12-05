export const locales = ['es', 'en'] as const
export type Locale = (typeof locales)[number]

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value)

// Interface labels. Section content lives in the admin.
export const ui = {
  es: {
    nav: { bio: 'Bio', music: 'Música', production: 'Zodiac', career: 'Trayectoria', gallery: 'Galería', contact: 'Booking' },
    scroll: 'Scroll',
    introTap: 'Tocá para escuchar',
    introSkip: 'Saltar intro',
    introStatement: 'Música para el momento en que el sol *se va* y empieza la noche.',
    bookNow: 'Escribir a booking',
    shows: 'Presentaciones',
    hotels: 'Hoteles',
    brands: 'Marcas',
    editions: 'Ediciones',
    followZodiac: 'Seguir a The Zodiac Ritual',
    readMore: 'Leer nota',
    rights: 'Todos los derechos reservados',
    menu: 'Menú',
    close: 'Cerrar',
  },
  en: {
    nav: { bio: 'Bio', music: 'Music', production: 'Zodiac', career: 'Career', gallery: 'Gallery', contact: 'Booking' },
    scroll: 'Scroll',
    introTap: 'Tap to listen',
    introSkip: 'Skip intro',
    introStatement: 'Music for the moment the sun *goes down* and the night begins.',
    bookNow: 'Email booking',
    shows: 'Shows',
    hotels: 'Hotels',
    brands: 'Brands',
    editions: 'Editions',
    followZodiac: 'Follow The Zodiac Ritual',
    readMore: 'Read article',
    rights: 'All rights reserved',
    menu: 'Menu',
    close: 'Close',
  },
} satisfies Record<Locale, unknown>

export type UI = (typeof ui)['es']
