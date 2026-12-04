import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: { es: 'Archivo', en: 'File' },
    plural: { es: 'Fotos y videos', en: 'Photos & videos' },
  },
  admin: {
    description: {
      es: 'Fotos y videos de la página. Subí imágenes JPG/PNG/WebP o videos MP4.',
      en: 'Site photos and videos. Upload JPG/PNG/WebP images or MP4 videos.',
    },
  },
  access: {
    read: () => true,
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
