import type { Field, GlobalConfig } from 'payload'
import { revalidateSite } from './revalidate'

const L = (es: string, en: string) => ({ es, en })

const heading = (es: string, en: string): Field => ({
  name: 'heading',
  label: L('Título de la sección', 'Section title'),
  type: 'text',
  localized: true,
  admin: { placeholder: `${es} / ${en}` },
})

const body: Field = {
  name: 'body',
  label: L('Texto', 'Text'),
  type: 'textarea',
  localized: true,
  admin: { description: L('Dejá una línea en blanco para separar párrafos.', 'Leave a blank line between paragraphs.') },
}

const image = (name = 'image', es = 'Foto', en = 'Photo'): Field => ({
  name,
  label: L(es, en),
  type: 'upload',
  relationTo: 'media',
})

// Cover of a detail page (bio, zodiac): photo or video, an optional vertical
// version for phones, and the short lines over it.
const cover = (page: { es: string; en: string }, factsHint: { es: string; en: string }, dots: boolean): Field[] => [
  {
    name: 'cover',
    label: L(`Portada de la página ${page.es} · foto o video`, `${page.en} page cover · photo or video`),
    type: 'upload',
    relationTo: 'media',
    admin: {
      description: L(
        'Ocupa toda la pantalla detrás del título. Mejor horizontal. Un video se reproduce en silencio y en loop. Vacío: se usa la portada de siempre.',
        'Fills the screen behind the title. Landscape works best. A video plays muted and looped. Empty: the usual cover is used.',
      ),
    },
  },
  {
    name: 'coverMobile',
    label: L('Portada · versión vertical para celular (opcional)', 'Cover · vertical version for phones (optional)'),
    type: 'upload',
    relationTo: 'media',
    admin: {
      description: L(
        'Se usa en pantallas angostas. Vacío: el celular muestra la portada de arriba, recortada.',
        'Used on narrow screens. Empty: phones show the cover above, cropped.',
      ),
    },
  },
  {
    name: 'coverFacts',
    label: L('Textos sobre la portada', 'Lines over the cover'),
    type: 'textarea',
    localized: true,
    admin: {
      rows: 3,
      description: L(`Uno por línea. ${factsHint.es}`, `One per line. ${factsHint.en}`),
    },
  },
  {
    name: 'coverDots',
    label: L('Trama de puntitos sobre la portada', 'Dot screen over the cover'),
    type: 'checkbox',
    defaultValue: dots,
  },
]

const venueList = (name: string, es: string, en: string): Field => ({
  name,
  label: L(es, en),
  type: 'array',
  labels: { singular: L('Lugar', 'Venue'), plural: L('Lugares', 'Venues') },
  admin: { initCollapsed: true },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', label: L('Nombre', 'Name'), type: 'text', required: true },
        { name: 'place', label: L('Ciudad / país', 'City / country'), type: 'text' },
      ],
    },
  ],
})

export const Home: GlobalConfig = {
  slug: 'home',
  label: L('Contenido de la página', 'Page content'),
  access: { read: () => true },
  hooks: { afterChange: [revalidateSite] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          name: 'hero',
          label: L('Portada', 'Hero'),
          fields: [
            {
              name: 'video',
              label: L('Video de fondo (MP4, con audio)', 'Background video (MP4, with audio)'),
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: L(
                  'Ideal: 30–90 s, 1080p, menos de 40 MB. Arranca muteado; la gente lo activa con el botón.',
                  'Ideal: 30–90 s, 1080p, under 40 MB. Starts muted; visitors unmute it with the button.',
                ),
              },
            },
            {
              name: 'layeredVideo',
              label: L('Video con la DJ recortada (logo detrás de ella)', 'Video with the DJ cut out (logo behind her)'),
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: L(
                  'Opcional. Formato "stacked alpha": el video arriba y la máscara de la DJ (mitad de tamaño) abajo a la izquierda. Si está cargado, reemplaza al video de fondo y el logo grande queda entre el mar y la DJ.',
                  'Optional. "Stacked alpha" format: the video on top and the DJ matte (half size) bottom-left. When set, it replaces the background video and the big logo sits between the sea and the DJ.',
                ),
              },
            },
            image('poster', 'Imagen mientras carga el video', 'Image shown while the video loads'),
            { name: 'tagline', label: L('Frase', 'Tagline'), type: 'text', localized: true },
            { name: 'location', label: L('Ubicación', 'Location'), type: 'text', localized: true },
          ],
        },
        {
          name: 'screens',
          label: L('Pantallas de la home', 'Home screens'),
          description: L(
            'Frases grandes de cada pantalla. Poné entre asteriscos las palabras a destacar (salen en un peso más fino). Si las dejás vacías se usa el texto por defecto.',
            'Big statement on each screen. Wrap highlighted words in asterisks (they are set in a lighter weight). Leave empty to use the default text.',
          ),
          fields: [
            { name: 'charo', label: L('Pantalla 2 · Bio', 'Screen 2 · Bio'), type: 'textarea', localized: true },
            { name: 'listen', type: 'textarea', localized: true, admin: { hidden: true } },
            { name: 'zodiac', label: L('Pantalla 5 · The Zodiac Ritual', 'Screen 5 · The Zodiac Ritual'), type: 'textarea', localized: true },
            {
              name: 'zodiacImage',
              type: 'upload',
              relationTo: 'media',
              // The Zodiac screen is black now; the stored photo stays.
              admin: { hidden: true },
            },
            // The booking screen now shows only the word; the old line stays stored.
            {
              name: 'booking',
              label: L('Cierre de Bio y Zodiac · Frase de booking', 'Bio and Zodiac closing · Booking line'),
              type: 'textarea',
              localized: true,
              admin: { description: L('Poné entre *asteriscos* la palabra en tipografía fina.', 'Wrap the light-weight word in *asterisks*.') },
            },
            {
              name: 'bookingImage',
              label: L('Foto de fondo · Booking', 'Background photo · Booking'),
              type: 'upload',
              relationTo: 'media',
              admin: { description: L('Si está vacía se usa el video del inicio.', 'If empty, the hero video is used.') },
            },
            {
              name: 'bookingShadow',
              label: L('Recorte con sombra · Booking (90%)', 'Cut-out with shadow · Booking (90%)'),
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: L(
                  'La persona con su sombra, sin fondo. Va al 90% entre la palabra y el recorte de la persona.',
                  'The person with her shadow, no background. Shown at 90% between the word and the person cut-out.',
                ),
              },
            },
            {
              name: 'bookingCutout',
              label: L('Recorte de la persona · Booking', 'Cut-out of the person · Booking'),
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: L(
                  'La misma foto sin fondo (WebP o PNG transparente). La palabra Booking queda entre la foto y este recorte.',
                  'The same photo without background (transparent WebP or PNG). The word Booking sits between the photo and this cut-out.',
                ),
              },
            },
            // The gallery screen left the home; its title stays so nothing stored is lost.
            { name: 'scene', type: 'textarea', localized: true, admin: { hidden: true } },
            // Same column as the old gallery photo: it already holds the orange portrait.
            {
              name: 'sceneImage',
              label: L('Foto de fondo · Pantalla 3 (Trayectoria)', 'Background photo · Screen 3 (Career)'),
              type: 'upload',
              relationTo: 'media',
            },
          ],
        },
        {
          name: 'intro',
          label: L('Intro', 'Intro'),
          fields: [
            {
              name: 'enabled',
              label: L('Mostrar la intro al entrar', 'Show the intro on arrival'),
              type: 'checkbox',
              defaultValue: true,
            },
            {
              name: 'statement',
              label: L('Frase de la intro', 'Intro statement'),
              type: 'textarea',
              localized: true,
              admin: {
                description: L(
                  'Poné entre asteriscos las palabras a destacar (salen en un peso más fino), por ejemplo: Música para el momento en que el sol *se va*.',
                  'Wrap highlighted words in asterisks (lighter weight), e.g. Music for the moment the sun *goes down*.',
                ),
              },
            },
          ],
        },
        {
          name: 'bio',
          label: L('Biografía', 'Bio'),
          fields: [
            heading('Biografía', 'Biography'),
            body,
            image(),
            ...cover(L('Bio', 'Bio'), L('Vacío: se muestra la ubicación del hero de la home.', 'Empty: the location from the home hero is shown.'), true),
            {
              name: 'stats',
              label: L('Datos destacados', 'Highlights'),
              type: 'array',
              maxRows: 4,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', label: L('Valor', 'Value'), type: 'text', required: true },
                    { name: 'label', label: L('Descripción', 'Label'), type: 'text', localized: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          name: 'music',
          label: L('Música', 'Music'),
          fields: [
            heading('Escuchá', 'Listen'),
            {
              name: 'sets',
              label: L('Sets (galería deslizable)', 'Sets (sliding gallery)'),
              labels: { singular: L('Set', 'Set'), plural: L('Sets', 'Sets') },
              admin: {
                description: L(
                  'Pegá el link de YouTube o SoundCloud de cada set. La portada y el título se toman solos; si escribís un título, se usa el tuyo. Arrastrá para cambiar el orden.',
                  'Paste the YouTube or SoundCloud link of each set. Cover and title come from the link; a title typed here replaces it. Drag to reorder.',
                ),
                initCollapsed: true,
                components: { RowLabel: '/components/admin/SetRowLabel#SetRowLabel' },
              },
              type: 'array',
              fields: [
                {
                  name: 'url',
                  label: L('Link de YouTube o SoundCloud', 'YouTube or SoundCloud link'),
                  type: 'text',
                  required: true,
                  validate: (v: string | null | undefined) =>
                    !v || /youtu\.?be|soundcloud\.com|on\.soundcloud/.test(v)
                      ? true
                      : 'Tiene que ser un link de YouTube o SoundCloud',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      label: L('Título (opcional)', 'Title (optional)'),
                      type: 'text',
                      localized: true,
                    },
                    {
                      name: 'place',
                      label: L('Lugar o fecha (opcional)', 'Place or date (optional)'),
                      type: 'text',
                      localized: true,
                      admin: { placeholder: 'Esperanza · Los Cabos 2025' },
                    },
                  ],
                },
              ],
            },
            // Replaced by the sets gallery; kept so old data stays readable.
            { name: 'youtubeUrl', type: 'text', admin: { hidden: true } },
            { name: 'soundcloudUrl', type: 'text', admin: { hidden: true } },
          ],
        },
        {
          name: 'residencies',
          label: L('Residencias', 'Residencies'),
          fields: [heading('Residencias', 'Residencies'), body, image(), venueList('venues', 'Residencias', 'Residencies')],
        },
        {
          name: 'production',
          label: L('Producción / Zodiac', 'Production / Zodiac'),
          fields: [
            heading('Producción de eventos', 'Event production'),
            body,
            ...cover(L('Zodiac', 'Zodiac'), L('Vacío: se muestra la cantidad de ediciones (por ejemplo «03 ediciones»).', 'Empty: the number of editions is shown (e.g. “03 editions”).'), false),
            {
              name: 'editions',
              label: L('Ediciones de The Zodiac Ritual', 'The Zodiac Ritual editions'),
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'sign', label: L('Signo', 'Sign'), type: 'text', required: true },
                    { name: 'venue', label: L('Lugar', 'Venue'), type: 'text' },
                  ],
                },
              ],
            },
            {
              name: 'orbit',
              label: L('Galería de Zodiac', 'Zodiac gallery'),
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              admin: {
                description: L(
                  'Fotos y videos de Zodiac, en este orden. Se muestran en la cinta de la pantalla Zodiac de la home y en la galería de la página Zodiac (la elegida ocupa el fondo y se ve grande en el marco del centro). La primera foto también encabeza la página Zodiac. Sin títulos: solo la imagen. Mejor fotos verticales. Un video se reproduce en silencio y en loop (ideal: corto, vertical, menos de 15 s).',
                  'Zodiac photos and videos, in this order. Shown in the reel of the home Zodiac screen and in the Zodiac page gallery (the picked one fills the background and shows large in the centre frame). The first photo also heads the Zodiac page. No titles: just the picture. Portrait photos work best. A video plays muted and looped (best: short, vertical, under 15 s).',
                ),
              },
            },
            { name: 'zodiacUrl', label: L('Link de The Zodiac Ritual', 'The Zodiac Ritual link'), type: 'text' },
          ],
        },
        {
          name: 'career',
          label: L('Trayectoria', 'Career'),
          fields: [
            heading('Últimas presentaciones', 'Latest shows'),
            venueList('shows', 'Presentaciones', 'Shows'),
            {
              name: 'showsMore',
              label: L('Última línea de la lista', 'Last line of the list'),
              type: 'text',
              localized: true,
              admin: {
                placeholder: '+ otros / + more',
                description: L('Se muestra al final de las presentaciones. Vacío para ocultarla.', 'Shown after the shows. Leave empty to hide it.'),
              },
            },
            { name: 'hotelsHeading', label: L('Título hoteles', 'Hotels title'), type: 'text', localized: true },
            { name: 'hotelsBody', label: L('Texto hoteles', 'Hotels text'), type: 'textarea', localized: true },
            venueList('hotels', 'Hoteles', 'Hotels'),
            { name: 'brandsHeading', label: L('Título marcas', 'Brands title'), type: 'text', localized: true },
            {
              name: 'brands',
              label: L('Marcas', 'Brands'),
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', label: L('Marca', 'Brand'), type: 'text', required: true },
                    { name: 'detail', label: L('Detalle', 'Detail'), type: 'text', localized: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          name: 'lineup',
          label: L('Compartió escenario', 'Shared the stage'),
          fields: [
            heading('Compartió escenario con', 'Shared the stage with'),
            {
              name: 'artists',
              label: L('Artistas', 'Artists'),
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', label: L('Artista', 'Artist'), type: 'text', required: true },
                    { name: 'country', label: L('País', 'Country'), type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
        {
          name: 'gallery',
          label: L('Galería', 'Gallery'),
          fields: [
            heading('Galería', 'Gallery'),
            {
              name: 'images',
              label: L('Fotos', 'Photos'),
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
            },
          ],
        },
        {
          name: 'press',
          label: L('Prensa', 'Press'),
          fields: [
            heading('Prensa', 'Press'),
            {
              name: 'items',
              label: L('Notas', 'Articles'),
              type: 'array',
              fields: [
                { name: 'outlet', label: L('Medio', 'Outlet'), type: 'text', required: true },
                { name: 'title', label: L('Título', 'Title'), type: 'text', localized: true },
                { name: 'url', label: 'Link', type: 'text' },
                image(),
              ],
            },
          ],
        },
        {
          name: 'contact',
          label: L('Contacto', 'Contact'),
          fields: [
            heading('Booking', 'Booking'),
            { name: 'body', label: L('Texto', 'Text'), type: 'textarea', localized: true },
          ],
        },
      ],
    },
  ],
}
