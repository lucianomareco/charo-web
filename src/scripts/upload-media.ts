// One-off: uploads a file to the media library and prints its id.
// Usage: MEDIA_FILE=/path/file.webp MEDIA_ALT="…" [REPLACE=1] npx payload run src/scripts/upload-media.ts
// REPLACE=1 first deletes any media with the same filename, so the new one keeps the name.
// SKIP_EXISTING=1 does nothing if a media with that filename is already there.
import { getPayload } from 'payload'
import config from '@payload-config'

const file = process.env.MEDIA_FILE
if (!file) throw new Error('Set MEDIA_FILE')

const payload = await getPayload({ config })
if (process.env.SKIP_EXISTING) {
  const filename = file.split('/').pop()
  const found = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
  if (found.docs.length) {
    console.log('exists', found.docs[0].id, filename)
    process.exit(0)
  }
}
if (process.env.REPLACE) {
  const filename = file.split('/').pop()
  await payload.delete({ collection: 'media', where: { filename: { equals: filename } }, context: { disableRevalidate: true } })
}
const doc = await payload.create({
  collection: 'media',
  data: { alt: process.env.MEDIA_ALT || '' },
  filePath: file,
  context: { disableRevalidate: true },
})
console.log('media', doc.id, doc.filename, doc.url)
