/**
 * Loads the press-kit content (ES + EN) and starter photos.
 * Run once: npm run seed
 * Re-running overwrites the page texts and uploads the photos again.
 */
import 'dotenv/config'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '@payload-config'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const photosDir = path.resolve(dirname, '../../instagram/charo_files')

const photos = {
  cover: { file: '920249895_18097911791678405_2397922919019744851_n.jpg', es: 'Charo en movimiento bajo luces violetas', en: 'Charo in motion under violet light' },
  booth: { file: '834356651_18090505574678405_6129798256421154674_n.jpg', es: 'Charo tocando con luz magenta', en: 'Charo playing under magenta light' },
  vinyl: { file: '743925766_18077367551678405_6200197043445804773_n.jpg', es: 'Charo frente a una pared de vinilos', en: 'Charo in front of a vinyl wall' },
  sunset: { file: '864468463_18093556295678405_928176655394089775_n.jpg', es: 'Charo al atardecer en Los Cabos', en: 'Charo at sunset in Los Cabos' },
  stage: { file: '941552520_1621951129948685_7529413030626520926_n.jpg', es: 'Charo en cabina con luces cálidas', en: 'Charo in the booth under warm lights' },
} as const

type Key = keyof typeof photos

const venues = (rows: [string, string?][]) => rows.map(([name, place]) => ({ name, place }))

async function run() {
  const payload = await getPayload({ config })
  const ctx = { disableRevalidate: true }

  const ids = {} as Record<Key, number>
  for (const [key, p] of Object.entries(photos) as [Key, (typeof photos)[Key]][]) {
    const doc = await payload.create({
      collection: 'media',
      locale: 'es',
      data: { alt: p.es },
      filePath: path.join(photosDir, p.file),
    })
    await payload.update({ collection: 'media', id: doc.id, locale: 'en', data: { alt: p.en } })
    ids[key] = doc.id as number
    payload.logger.info(`media: ${key}`)
  }

  await payload.updateGlobal({
    slug: 'site',
    locale: 'es',
    context: ctx,
    data: {
      contactEmail: 'bookings@charo.com',
      socials: {
        instagram: 'https://www.instagram.com/callme.charo/',
        youtube: 'https://www.youtube.com/@deejaycharo',
        soundcloud: 'https://soundcloud.com/charodj',
        spotify: 'https://open.spotify.com/user/misscharo',
      },
      seo: {
        title: 'CHARO · DJ & productora de eventos',
        description:
          'DJ argentina radicada en Los Cabos. House con líneas finas y grooveras. Residente en los principales hoteles de México y creadora de The Zodiac Ritual.',
        image: ids.cover,
      },
    },
  })
  await payload.updateGlobal({
    slug: 'site',
    locale: 'en',
    context: ctx,
    data: {
      seo: {
        title: 'CHARO · DJ & event producer',
        description:
          'Argentine DJ based in Los Cabos. House music with fine, groovy lines. Resident at Mexico’s leading hotels and creator of The Zodiac Ritual.',
      },
    },
  })

  const shows = venues([
    ['Crania Reclaim', 'Los Cabos, MX'],
    ['The Cape', 'Los Cabos, MX'],
    ['Phonique', 'CDMX, MX'],
    ['Dinsmoor', 'MX'],
    ['RBM Iberoamerican Race After Party', 'Autódromo Hermanos Rodríguez, CDMX'],
    ['PRIDE MX w/ Adidas', 'CDMX, MX'],
    ['The Hall', 'Miami, USA'],
    ['BOHO', 'Miami, USA'],
    ['Tree House', 'Miami, USA'],
    ['Río Electronic Festival', 'ARG'],
    ['Jet BA', 'ARG'],
    ['Off Sonar 2014 & 2017', 'ARG'],
    ['Zeff', 'ARG'],
    ['Somma', 'CDMX, MX'],
    ['Supra Rooftop', 'CDMX, MX'],
    ['Veleros', 'Los Cabos, MX'],
    ['El Ganzo', 'Los Cabos, MX'],
  ])
  const hotels = venues([
    ['Four Seasons', 'Costa Palmas'],
    ['Delphine', 'Costa Palmas'],
    ['Chileno Bay', 'Los Cabos'],
    ['One & Only Palmilla', 'Los Cabos'],
    ['Montage', 'Los Cabos'],
    ['The Cape', 'Los Cabos'],
    ['JW Marriott', 'CDMX'],
    ['Hotel W', 'CDMX'],
    ['Hotel Continental', 'ARG'],
  ])
  const residencyVenues = venues([
    ['Le Blanc Spa & Resort', 'Los Cabos'],
    ['Flora Farms', 'Los Cabos'],
    ['Esperanza Auberge Resorts', 'Los Cabos'],
    ['Hotel El Ganzo', 'Los Cabos'],
  ])
  const artists = [
    ['Riva Starr', 'LDN'], ['Viken Arman', 'FR'], ['Khen', 'ISR'], ['Bushwacka', 'UK'], ['Joeski', 'US'],
    ['Mandrake', 'MX'], ['Anika Kunst', 'ES'], ['Anderson Noise', 'BR'], ['Isbel', 'ES'], ['Colossio', 'MX'],
    ['Soundexile', 'AR'], ['Mariano Mellino', 'AR'], ['Vasami', 'AR'], ['Carlos Alfonsín', 'AR'],
    ['Bodeler', 'AR'], ['Deep Mariano', 'AR'], ['Matias Sunblad', 'AR'],
  ].map(([name, country]) => ({ name, country }))

  const es = await payload.updateGlobal({
    slug: 'home',
    locale: 'es',
    context: ctx,
    data: {
      hero: {
        poster: ids.cover,
        tagline: 'House con líneas finas y grooveras.',
        location: 'Buenos Aires — Los Cabos',
      },
      bio: {
        heading: 'Biografía',
        body:
          'DJ originaria de Buenos Aires, Argentina. Inició su trayectoria hace 12 años y se ha presentado en Argentina, México y Estados Unidos.\n\nSi bien posee un estilo ecléctico, su música está enraizada en el House y se caracteriza por tener líneas finas y grooveras.\n\nDesde 2022 ha participado en cientos de eventos para las principales marcas hoteleras de México, lo que le permitió desarrollar un sonido sofisticado y único para eventos sociales de lujo, actividades de wellness y torneos.',
        image: ids.booth,
        stats: [
          { value: '12+', label: 'años en cabina' },
          { value: '3', label: 'países' },
          { value: '100+', label: 'eventos en hoteles' },
        ],
      },
      music: {
        heading: 'Escuchá',
        youtubeUrl: '',
        soundcloudUrl: 'https://soundcloud.com/charodj',
      },
      residencies: {
        heading: 'Residencias',
        body: 'Charo es DJ residente de algunas de las principales marcas hoteleras de Los Cabos.',
        image: ids.sunset,
        venues: residencyVenues,
      },
      production: {
        heading: 'Producción de eventos',
        body:
          'A partir de la combinación de su perfil universitario y musical, Charo orientó su carrera a la producción de eventos. Se distingue por desarrollar propuestas conceptuales a través de su marca Dance For Life.\n\nEn 2024 lanzó The Zodiac Ritual, un ciclo que rinde tributo al cosmos y a las temporadas astrológicas. En 2025 patrocinó junto a DJCO el Clean Up Day BCS, un movimiento para la limpieza de playas y océanos. En 2026 fue sponsor y marca aliada de PÁLPITO, el evento oficial del Pride de Los Cabos en Crania Reclaim.\n\nSe consolidó en la escena de Los Cabos produciendo en Crania, Hotel Viceroy, Acre – Espacio Agaves, Hotel El Ganzo, Castillo Blarney, Veleros, Hotel Flamboyan y Liebre Matrera, entre otros.',
        editions: [
          { sign: 'Gemini', venue: 'Hotel Viceroy', image: ids.cover },
          { sign: 'Taurus', venue: 'Castillo Blarney', image: ids.stage },
          { sign: 'Pisces', venue: 'Veleros Beach Club', image: ids.vinyl },
        ],
        zodiacUrl: 'https://www.instagram.com/thezodiacritual/',
      },
      career: {
        heading: 'Presentaciones',
        shows,
        hotelsHeading: 'Hoteles',
        hotelsBody: 'Residencias y presentaciones en grandes marcas hoteleras.',
        hotels,
        brandsHeading: 'Marcas',
        brands: [
          { name: 'Adidas MX', detail: '2022, 2023 y 2025' },
          { name: 'Roxy MX', detail: 'Festival internacional de surf Reina Calafia (2026)' },
          { name: 'D’Intensive by Sersana', detail: 'DJ estelar (MX, 2022)' },
          { name: 'Festival Internacional de Diseño', detail: 'Argentina' },
        ],
      },
      lineup: { heading: 'Compartió escenario con', artists },
      gallery: {
        heading: 'Galería',
        images: [ids.booth, ids.vinyl, ids.stage, ids.sunset, ids.cover],
      },
      press: {
        heading: 'Prensa',
        items: [
          {
            outlet: 'Estendencia News (MX)',
            title: 'La DJ argentina que fusionó la música electrónica, la espiritualidad y la astrología',
            url: '',
            image: ids.cover,
          },
        ],
      },
      contact: {
        heading: 'Booking',
        body: 'Fiestas, hoteles, marcas y eventos privados. Escribime y armamos la propuesta.',
      },
    },
  })

  // English: same arrays (row ids kept) with translated localized fields.
  const tr = <T extends { id?: string | null }>(rows: T[] | null | undefined, values: Partial<T>[]) =>
    (rows || []).map((row, i) => ({ ...row, ...values[i] }))

  await payload.updateGlobal({
    slug: 'home',
    locale: 'en',
    context: ctx,
    data: {
      hero: { tagline: 'House music with fine, groovy lines.', location: 'Buenos Aires — Los Cabos' },
      bio: {
        heading: 'Biography',
        body:
          'DJ from Buenos Aires, Argentina. She started her career 12 years ago and has played across Argentina, Mexico and the United States.\n\nHer style is eclectic, but her music is rooted in House, with fine, groovy lines.\n\nSince 2022 she has played hundreds of events for Mexico’s leading hotel brands, shaping a sophisticated, unique sound for luxury social events, wellness experiences and tournaments.',
        stats: tr(es.bio?.stats, [{ label: 'years in the booth' }, { label: 'countries' }, { label: 'hotel events' }]),
      },
      music: { heading: 'Listen' },
      residencies: {
        heading: 'Residencies',
        body: 'Charo is resident DJ for some of the leading hotel brands in Los Cabos.',
      },
      production: {
        heading: 'Event production',
        body:
          'Combining her academic and musical background, Charo has steered her career toward event production, creating concept-driven experiences through her brand Dance For Life.\n\nIn 2024 she launched The Zodiac Ritual, a series that pays tribute to the cosmos and the astrological seasons. In 2025 she sponsored Clean Up Day BCS with DJCO, a movement to clean beaches and oceans. In 2026 she was sponsor and partner brand of PÁLPITO, the official Los Cabos Pride event at Crania Reclaim.\n\nShe is now an established producer in the Los Cabos scene, with events at Crania, Hotel Viceroy, Acre – Espacio Agaves, Hotel El Ganzo, Castillo Blarney, Veleros, Hotel Flamboyan and Liebre Matrera, among others.',
      },
      career: {
        heading: 'Shows',
        hotelsHeading: 'Hotels',
        hotelsBody: 'Residencies and performances for major hotel brands.',
        brandsHeading: 'Brands',
        brands: tr(es.career?.brands, [
          { detail: '2022, 2023 & 2025' },
          { detail: 'Reina Calafia international surf festival (2026)' },
          { detail: 'Headline DJ (MX, 2022)' },
          { detail: 'Argentina' },
        ]),
      },
      lineup: { heading: 'Shared the stage with' },
      gallery: { heading: 'Gallery' },
      press: {
        heading: 'Press',
        items: tr(es.press?.items, [
          { title: 'The Argentine DJ fusing electronic music, spirituality and astrology' },
        ]),
      },
      contact: {
        heading: 'Booking',
        body: 'Parties, hotels, brands and private events. Write to me and we’ll shape the proposal.',
      },
    },
  })

  payload.logger.info('Seed listo ✔')
  process.exit(0)
}

try {
  await run()
} catch (err) {
  console.error(err)
  process.exit(1)
}
