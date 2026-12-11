import type { CollectionConfig } from 'payload'
import { revalidateMedia, revalidateMediaDelete } from '../globals/revalidate'

// Files live at the root of the Vercel Blob store (the store id is part of the
// token). The admin list and pickers need a direct link: Payload's own
// /api/media/file/ route cannot read Blob files here (they are served straight
// from the CDN), so a thumbnail built from it never loads. Locally, without a
// token, files are on disk and that route works.
const blobStore = process.env.BLOB_READ_WRITE_TOKEN?.match(/^vercel_blob_rw_([a-z\d]+)_/i)?.[1]
const fileURL = (filename: string) =>
  blobStore
    ? `https://${blobStore.toLowerCase()}.public.blob.vercel-storage.com/${encodeURIComponent(filename)}`
    : `/api/media/file/${encodeURIComponent(filename)}`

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
    // The small size of an image, else the image itself; videos have none.
    adminThumbnail: ({ doc }) => {
      const d = doc as { filename?: string; mimeType?: string; sizes?: { thumb?: { filename?: string | null } } }
      const f = d.sizes?.thumb?.filename || (d.mimeType?.startsWith('image/') ? d.filename : null)
      return f ? fileURL(f) : null
    },
  },
}
