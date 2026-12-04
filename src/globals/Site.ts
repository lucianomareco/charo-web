import type { GlobalConfig } from 'payload'
import { revalidateSite } from './revalidate'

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
