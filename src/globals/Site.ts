import type { Field, GlobalConfig } from 'payload'
import { revalidateSite } from './revalidate'
import { isHex } from '../lib/palette'
import { textFields, textGroups } from '../lib/texts'

const L = (es: string, en: string) => ({ es, en })

export const Site: GlobalConfig = {
  slug: 'site',
  label: L('Ajustes generales', 'General settings'),
  access: { read: () => true },
  hooks: { afterChange: [revalidateSite] },
  fields: [
    {
      name: 'contactEmail',
      label: L('Mail de booking', 'Booking email'),
      type: 'email',
      required: true,
      admin: { description: L('A este mail llegan las consultas.', 'Inquiries go to this email.') },
    },
    {
      name: 'logo',
      label: L('Logo (SVG o PNG transparente)', 'Logo (SVG or transparent PNG)'),
      type: 'upload',
      relationTo: 'media',
      admin: { description: L('Si está vacío se muestra "CHARO" en tipografía.', 'If empty, "CHARO" is set in type.') },
    },
    {
      name: 'socials',
      label: L('Redes', 'Social links'),
      type: 'group',
      fields: [
        { name: 'instagram', type: 'text', label: 'Instagram' },
        { name: 'youtube', type: 'text', label: 'YouTube' },
        { name: 'soundcloud', type: 'text', label: 'SoundCloud' },
        { name: 'spotify', type: 'text', label: 'Spotify' },
      ],
    },
    {
      name: 'palette',
      label: L('Paleta de colores', 'Color palette'),
      type: 'group',
      admin: {
        description: L(
          'Los cinco colores con los que se arma todo el sitio. Elegí una paleta o armá la tuya.',
          'The five colors the whole site is built from. Pick a palette or make your own.',
        ),
      },
      fields: [
        {
          name: 'preset',
          label: L('Paleta', 'Palette'),
          type: 'select',
          defaultValue: 'nocheRosa',
          required: true,
          options: [
            { value: 'nocheRosa', label: L('Noche rosa', 'Pink night') },
            { value: 'atardecer', label: L('Atardecer en Los Cabos', 'Los Cabos sunset') },
            { value: 'ritual', label: L('Ritual (Zodiac)', 'Ritual (Zodiac)') },
            { value: 'custom', label: L('Personalizada', 'Custom') },
          ],
        },
        ...(
          [
            ['night', L('Noche (fondo oscuro)', 'Night (dark background)')],
            ['paper', L('Papel (fondo claro)', 'Paper (light background)')],
            ['primary', L('Principal (color de marca)', 'Primary (brand color)')],
            ['deep', L('Profundo (principal oscuro)', 'Deep (dark primary)')],
            ['accent', L('Acento (detalles y hover)', 'Accent (details and hover)')],
          ] as const
        ).map(([name, label]) => ({
          name,
          label,
          type: 'text' as const,
          validate: (v: unknown) => isHex(v) || 'Usá un color hex, por ejemplo #ff0063',
          admin: {
            components: { Field: '/components/admin/ColorField#ColorField' },
            placeholder: '#ff0063',
            condition: (_: unknown, sibling: { preset?: string }) => sibling?.preset === 'custom',
            description: L('Elegí el color con el cuadrado o escribí el hex. Vacío usa Noche rosa.', 'Pick with the swatch or type the hex. Empty uses Pink night.'),
          },
        })),
      ],
    },
    {
      name: 'texts',
      label: L('Textos del sitio', 'Site texts'),
      type: 'group',
      admin: {
        description: L(
          'Botones, menú y etiquetas, en cada idioma (cambiá el idioma arriba a la derecha). Los textos largos de cada sección están en Página principal. Si dejás un campo vacío se usa el texto original.',
          'Buttons, menu and labels, per language (switch the language at the top right). The long texts of each section are in Home page. An empty field uses the original text.',
        ),
      },
      fields: (Object.keys(textGroups) as (keyof typeof textGroups)[]).map((group) => ({
        type: 'collapsible' as const,
        label: textGroups[group],
        admin: { initCollapsed: true },
        fields: textFields
          .filter((f) => f.group === group)
          .map(
            (f): Field =>
              f.long
                ? { name: f.name, label: f.label, type: 'textarea', localized: true }
                : { name: f.name, label: f.label, type: 'text', localized: true },
          ),
      })),
    },
    {
      name: 'seo',
      label: 'SEO',
      type: 'group',
      fields: [
        { name: 'title', type: 'text', localized: true, label: L('Título de la pestaña', 'Tab title') },
        {
          name: 'description',
          type: 'textarea',
          localized: true,
          label: L('Descripción para Google', 'Google description'),
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: L('Imagen al compartir el link', 'Link preview image'),
        },
      ],
    },
  ],
}
