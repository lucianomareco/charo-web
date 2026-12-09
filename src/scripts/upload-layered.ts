// One-off: uploads the stacked-alpha hero video and assigns it to home.hero.layeredVideo.
// Usage: LAYERED_FILE=/path/video.mp4 npx payload run src/scripts/upload-layered.ts
import { getPayload } from 'payload'
import config from '@payload-config'

const file = process.env.LAYERED_FILE
if (!file) throw new Error('Set LAYERED_FILE')

const payload = await getPayload({ config })
const doc = await payload.create({
  collection: 'media',
  data: { alt: 'CHARO en East Cape, Los Cabos' },
  filePath: file,
  context: { disableRevalidate: true },
})
const home = await payload.findGlobal({ slug: 'home', depth: 0 })
await payload.updateGlobal({
  slug: 'home',
  data: { hero: { ...home.hero, layeredVideo: doc.id } },
  context: { disableRevalidate: true },
})
console.log('layered video', doc.id, doc.url)
