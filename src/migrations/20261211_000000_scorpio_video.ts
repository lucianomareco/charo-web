import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Data: the Scorpio Season video (converted from the client's 4K HEVC .mov to a
// 12 s vertical H.264 MP4, already uploaded to Vercel Blob) becomes the media
// of the Scorpio Season edition, so its orbit card plays it. Plain SQL with no
// parameters: a parameterised query cannot hold several statements.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   INSERT INTO "media" ("url", "filename", "mime_type", "filesize", "width", "height")
   SELECT 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-scorpio-season.mp4', 'zodiac-scorpio-season.mp4', 'video/mp4', 3909198, 720, 1280
   WHERE NOT EXISTS (SELECT 1 FROM "media" WHERE "filename" = 'zodiac-scorpio-season.mp4');
   INSERT INTO "media_locales" ("alt", "_locale", "_parent_id")
   SELECT v.alt, v.loc::"_locales", m."id"
   FROM (SELECT "id" FROM "media" WHERE "filename" = 'zodiac-scorpio-season.mp4' ORDER BY "id" DESC LIMIT 1) m
   CROSS JOIN (VALUES ('Charo en The Zodiac Ritual · Scorpio Season', 'es'), ('Charo at The Zodiac Ritual · Scorpio Season', 'en')) AS v(alt, loc)
   ON CONFLICT DO NOTHING;
   UPDATE "home_production_editions"
   SET "image_id" = (SELECT "id" FROM "media" WHERE "filename" = 'zodiac-scorpio-season.mp4' ORDER BY "id" DESC LIMIT 1)
   WHERE "sign" ILIKE 'scorpio%';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "home_production_editions"
   SET "image_id" = (SELECT "id" FROM "media" WHERE "filename" LIKE 'The Zodiac Ritual @ Acre Resort @ Void%' ORDER BY "id" DESC LIMIT 1)
   WHERE "sign" ILIKE 'scorpio%';
   DELETE FROM "media" WHERE "filename" = 'zodiac-scorpio-season.mp4';`)
}
