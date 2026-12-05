export const locales = ['es', 'en'] as const
export type Locale = (typeof locales)[number]

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value)

// Interface labels. Section content lives in the admin.
export const ui = {
  es: {
    nav: { bio: 'Bio', career: 'Trayectoria', zodiac: 'Zodiac', gallery: 'Galería', booking: 'Booking' },
    back: 'Volver al inicio',
    next: 'Siguiente',
    fullBio: 'Bio completa',
    listen: 'Escuchá',
    screenBio: 'Bio',
    screenScene: 'Trayectoria',
    screenBooking: 'Booking',
    charoStatement: 'DJ de *Buenos Aires* a Los Cabos. House de líneas finas y grooveras.',
    sceneStatement: 'De Los Cabos a Miami: *cientos de eventos* para hoteles, marcas y festivales.',
    bookingStatement: 'Escribime y *armamos* la propuesta.',
    counts: { residencies: 'Residencias', shows: 'Presentaciones', hotels: 'Hoteles', brands: 'Marcas' },
    cards: { career: 'Trayectoria', zodiac: 'The Zodiac Ritual', gallery: 'Galería' },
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
    nav: { bio: 'Bio', career: 'Career', zodiac: 'Zodiac', gallery: 'Gallery', booking: 'Booking' },
    back: 'Back home',
    next: 'Next',
    fullBio: 'Full bio',
    listen: 'Listen',
    screenBio: 'Bio',
    screenScene: 'Career',
    screenBooking: 'Booking',
    charoStatement: 'A DJ from *Buenos Aires* to Los Cabos. House with fine, groovy lines.',
    sceneStatement: 'From Los Cabos to Miami: *hundreds of events* for hotels, brands and festivals.',
    bookingStatement: "Write to me and *let's build* the proposal.",
    counts: { residencies: 'Residencies', shows: 'Shows', hotels: 'Hotels', brands: 'Brands' },
    cards: { career: 'Career', zodiac: 'The Zodiac Ritual', gallery: 'Gallery' },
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
