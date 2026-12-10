import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import { es } from '@payloadcms/translations/languages/es'
import { en } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Site } from './globals/Site'
import { Home } from './globals/Home'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const databaseUrl = process.env.DATABASE_URL || ''

// Postgres (Neon) in production, SQLite file for local development.
const db = databaseUrl.startsWith('postgres')
  ? postgresAdapter({
      pool: { connectionString: databaseUrl },
      // Schema changes go through migrations only (npm run payload migrate:create).
      push: false,
      migrationDir: path.resolve(dirname, 'migrations'),
    })
  : sqliteAdapter({
      client: { url: databaseUrl || 'file:./charo.db' },
      migrationDir: path.resolve(dirname, 'migrations-sqlite'),
    })

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · CHARO admin' },
    components: {
      // Converts iPhone .mov / 4K videos to web MP4 in the browser before upload.
      providers: ['/components/admin/VideoConverter#VideoConverter'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    supportedLanguages: { es, en },
    fallbackLanguage: 'es',
  },
  localization: {
    locales: [
      { label: 'Español', code: 'es' },
      { label: 'English', code: 'en' },
    ],
    defaultLocale: 'es',
    fallback: true,
  },
  collections: [Users, Media],
  globals: [Home, Site],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db,
  sharp,
  plugins: [
    // Files go to Vercel Blob when the token exists; otherwise to ./media on disk.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // Media is public: serve files straight from the Blob CDN (better for video).
      collections: { media: { disablePayloadAccessControl: true } },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
      clientUploads: true,
    }),
  ],
})
