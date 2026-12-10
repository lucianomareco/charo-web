import type { CollectionConfig } from 'payload'
import { revalidateMedia, revalidateMediaDelete } from '../globals/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: { es: 'Archivo', en: 'File' },
    plural: { es: 'Fotos y videos', en: 'Photos & videos' },
  },
  admin: {
    description: {
      es: 'Fotos y videos de la página. Imágenes JPG, PNG o WebP. Videos de cualquier formato, incluidos los .mov del iPhone: antes de subirlos se convierten solos a MP4 en calidad HD (tarda un poco, no cierres la pestaña).',
      en: 'Site photos and videos. JPG, PNG or WebP images. Videos in any format, iPhone .mov included: before uploading they are converted to HD MP4 automatically (it takes a moment, keep the tab open).',
    },
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [revalidateMedia],
    afterDelete: [revalidateMediaDelete],
  },
  fields: [
    {
      name: 'alt',
      label: { es: 'Descripción (accesibilidad)', en: 'Description (accessibility)' },
      type: 'text',
      localized: true,
    },
  ],
  upload: {
    mimeTypes: ['image/*', 'video/mp4', 'video/webm', 'video/quicktime'],
    imageSizes: [
      { name: 'thumb', width: 480 },
      { name: 'large', width: 1600 },
    ],
    adminThumbnail: 'thumb',
  },
}
