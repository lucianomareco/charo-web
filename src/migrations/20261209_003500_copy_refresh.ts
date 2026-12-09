import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

// Copy refresh (Dec 2026): every fact said once, in third person, short and
// label-like (after guidosartoris.com). The sound line lives on the home's
// bio screen; the bio tells the story in order (origin, sound, work); the
// numbers stay in the highlights; booking asks for date, venue and type.
// Only text fields change. `down` puts the previous copy back.

type Copy = {
  home: {
    bioBody: string
    musicHeading: string
    residenciesBody: string
    productionBody: string
    hotelsBody: string
    contactBody: string
  }
  seoDescription: string
}

const next: Record<'es' | 'en', Copy> = {
  es: {
    home: {
      bioBody: [
        'Charo es DJ y productora de eventos. Nació en Buenos Aires, se formó en la escena electrónica argentina y hoy vive en Los Cabos, México.',
        'Su música parte del House y se mueve con libertad: sets eclécticos, elegantes y con groove, que leen cada momento sin perder identidad.',
        'Desde 2022 trabaja con las principales marcas hoteleras de México en eventos sociales de lujo, experiencias de wellness y torneos. Esa escuela le dio un sonido sofisticado, pensado para cada espacio y cada público.',
      ].join('\n\n'),
      musicHeading: 'Sets en vivo',
      residenciesBody: 'Hoteles donde Charo tiene residencia fija.',
      productionBody: [
        'Charo también produce eventos. Con formación universitaria y musical, crea propuestas conceptuales bajo su marca Dance For Life.',
        'En 2024 lanzó The Zodiac Ritual, un ciclo que celebra cada temporada astrológica. En 2025 impulsó con DJCO el Clean Up Day BCS, por la limpieza de playas y océanos, y en 2026 fue marca aliada de PÁLPITO, el evento oficial del Pride de Los Cabos en Crania Reclaim.',
        'Produjo en Crania, Hotel Viceroy, Acre – Espacio Agaves, Hotel El Ganzo, Castillo Blarney, Veleros, Hotel Flamboyan y Liebre Matrera, entre otros.',
      ].join('\n\n'),
      hotelsBody: 'Presentaciones en hoteles de Los Cabos, Costa Palmas, Ciudad de México y Buenos Aires.',
      contactBody:
        'Hoteles, eventos privados, marcas y clubes. Contanos fecha, lugar y tipo de evento y te enviamos una propuesta.',
    },
    seoDescription:
      'Charo, DJ y productora de eventos entre Buenos Aires y Los Cabos. House de líneas finas y grooveras para hoteles de lujo, eventos privados y marcas. Creadora de The Zodiac Ritual.',
  },
  en: {
    home: {
      bioBody: [
        "Charo is a DJ and event producer. Born in Buenos Aires, she came up in Argentina's electronic scene and now lives in Los Cabos, Mexico.",
        'Her music starts from House and moves freely: eclectic, elegant sets with groove that read every moment without losing their identity.',
        "Since 2022 she has worked with Mexico's leading hotel brands on luxury social events, wellness experiences and tournaments. That school gave her a sophisticated sound, tailored to each space and each crowd.",
      ].join('\n\n'),
      musicHeading: 'Live sets',
      residenciesBody: 'Hotels where Charo holds a regular residency.',
      productionBody: [
        'Charo also produces events. With an academic and musical background, she creates concept-driven experiences under her brand Dance For Life.',
        'In 2024 she launched The Zodiac Ritual, a series celebrating each astrological season. In 2025 she backed Clean Up Day BCS with DJCO, for cleaner beaches and oceans, and in 2026 she was a partner brand of PÁLPITO, the official Los Cabos Pride event at Crania Reclaim.',
        'She has produced at Crania, Hotel Viceroy, Acre – Espacio Agaves, Hotel El Ganzo, Castillo Blarney, Veleros, Hotel Flamboyan and Liebre Matrera, among others.',
      ].join('\n\n'),
      hotelsBody: 'Performances at hotels in Los Cabos, Costa Palmas, Mexico City and Buenos Aires.',
      contactBody:
        "Hotels, private events, brands and clubs. Share the date, venue and type of event and we'll send you a proposal.",
    },
    seoDescription:
      'Charo, DJ and event producer between Buenos Aires and Los Cabos. House with fine, groovy lines for luxury hotels, private events and brands. Creator of The Zodiac Ritual.',
  },
}

const previous: Record<'es' | 'en', Copy> = {
  es: {
    home: {
      bioBody:
        'DJ originaria de Buenos Aires, Argentina. Inició su trayectoria hace 12 años y se ha presentado en Argentina, México y Estados Unidos.\n\nSi bien posee un estilo ecléctico, su música está enraizada en el House y se caracteriza por tener líneas finas y grooveras.\n\nDesde 2022 ha participado en cientos de eventos para las principales marcas hoteleras de México, lo que le permitió desarrollar un sonido sofisticado y único para eventos sociales de lujo, actividades de wellness y torneos.',
      musicHeading: 'Escuchá',
      residenciesBody: 'Charo es DJ residente de algunas de las principales marcas hoteleras de Los Cabos.',
      productionBody:
        'A partir de la combinación de su perfil universitario y musical, Charo orientó su carrera a la producción de eventos. Se distingue por desarrollar propuestas conceptuales a través de su marca Dance For Life.\n\nEn 2024 lanzó The Zodiac Ritual, un ciclo que rinde tributo al cosmos y a las temporadas astrológicas. En 2025 patrocinó junto a DJCO el Clean Up Day BCS, un movimiento para la limpieza de playas y océanos. En 2026 fue sponsor y marca aliada de PÁLPITO, el evento oficial del Pride de Los Cabos en Crania Reclaim.\n\nSe consolidó en la escena de Los Cabos produciendo en Crania, Hotel Viceroy, Acre – Espacio Agaves, Hotel El Ganzo, Castillo Blarney, Veleros, Hotel Flamboyan y Liebre Matrera, entre otros.',
      hotelsBody: 'Residencias y presentaciones en grandes marcas hoteleras.',
      contactBody: 'Fiestas, hoteles, marcas y eventos privados. Escribime y armamos la propuesta.',
    },
    seoDescription:
      'DJ argentina radicada en Los Cabos. House con líneas finas y grooveras. Residente en los principales hoteles de México y creadora de The Zodiac Ritual.',
  },
  en: {
    home: {
      bioBody:
        'DJ from Buenos Aires, Argentina. She started her career 12 years ago and has played across Argentina, Mexico and the United States.\n\nHer style is eclectic, but her music is rooted in House, with fine, groovy lines.\n\nSince 2022 she has played hundreds of events for Mexico’s leading hotel brands, shaping a sophisticated, unique sound for luxury social events, wellness experiences and tournaments.',
      musicHeading: 'Listen',
      residenciesBody: 'Charo is resident DJ for some of the leading hotel brands in Los Cabos.',
      productionBody:
        'Combining her academic and musical background, Charo has steered her career toward event production, creating concept-driven experiences through her brand Dance For Life.\n\nIn 2024 she launched The Zodiac Ritual, a series that pays tribute to the cosmos and the astrological seasons. In 2025 she sponsored Clean Up Day BCS with DJCO, a movement to clean beaches and oceans. In 2026 she was sponsor and partner brand of PÁLPITO, the official Los Cabos Pride event at Crania Reclaim.\n\nShe is now an established producer in the Los Cabos scene, with events at Crania, Hotel Viceroy, Acre – Espacio Agaves, Hotel El Ganzo, Castillo Blarney, Veleros, Hotel Flamboyan and Liebre Matrera, among others.',
      hotelsBody: 'Residencies and performances for major hotel brands.',
      contactBody: 'Parties, hotels, brands and private events. Write to me and we’ll shape the proposal.',
    },
    seoDescription:
      'Argentine DJ based in Los Cabos. House music with fine, groovy lines. Resident at Mexico’s leading hotels and creator of The Zodiac Ritual.',
  },
}

type Args = Pick<MigrateUpArgs, 'payload' | 'req'>

export async function applyCopy({ payload, req }: Args, copy: Record<'es' | 'en', Copy>) {
  const context = { disableRevalidate: true }
  for (const locale of ['es', 'en'] as const) {
    const c = copy[locale]
    // Groups are sent whole (read back first) so nothing else in them changes.
    const home = (await payload.findGlobal({ slug: 'home', locale, depth: 0, req })) as any
    await payload.updateGlobal({
      slug: 'home',
      locale,
      depth: 0,
      req,
      context,
      data: {
        bio: { ...home.bio, body: c.home.bioBody },
        music: { ...home.music, heading: c.home.musicHeading },
        residencies: { ...home.residencies, body: c.home.residenciesBody },
        production: { ...home.production, body: c.home.productionBody },
        career: { ...home.career, hotelsBody: c.home.hotelsBody },
        contact: { ...home.contact, body: c.home.contactBody },
      } as never,
    })
    const site = (await payload.findGlobal({ slug: 'site', locale, depth: 0, req })) as any
    await payload.updateGlobal({
      slug: 'site',
      locale,
      depth: 0,
      req,
      context,
      data: { seo: { ...site.seo, description: c.seoDescription } } as never,
    })
  }
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await applyCopy({ payload, req }, next)
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await applyCopy({ payload, req }, previous)
}
