export const locales = ['es', 'en'] as const
export type Locale = (typeof locales)[number]

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value)

// Interface labels. Section content lives in the admin.
export const ui = {
  es: {
    nav: { bio: 'Bio', music: 'Música', production: 'Zodiac', career: 'Trayectoria', gallery: 'Galería', contact: 'Booking' },
    soundOn: 'Escuchar el set',
    soundOff: 'Silenciar',
    scroll: 'Scroll',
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
    soundOn: 'Play the set',
    soundOff: 'Mute',
    scroll: 'Scroll',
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
