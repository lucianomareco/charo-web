import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Data: the home hero becomes the 20.5 s cut of the East Cape set (YouTube
// Wlh5L22LT58, from 0:51.5), skipping the few frames of the previous shot at
// 0:51, with its last second fading into its first. A perspective fix levels
// the DJ table while keeping the horizon straight. The plain video, the
// stacked-alpha one and the poster with its sizes are already at the root of
// Vercel Blob. Plain SQL with no parameters: a parameterised query cannot hold
// several statements. Safe to rerun: rows are only added when missing.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   INSERT INTO "media" ("url", "thumbnail_u_r_l", "filename", "mime_type", "filesize", "width", "height", "focal_x", "focal_y",
     "sizes_thumb_url", "sizes_thumb_width", "sizes_thumb_height", "sizes_thumb_mime_type", "sizes_thumb_filesize", "sizes_thumb_filename",
     "sizes_large_url", "sizes_large_width", "sizes_large_height", "sizes_large_mime_type", "sizes_large_filesize", "sizes_large_filename")
   SELECT v.* FROM (VALUES
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/charo-hero-sunset-8.mp4', NULL::varchar, 'charo-hero-sunset-8.mp4', 'video/mp4', 7573746, 1920, 1080, NULL::numeric, NULL::numeric,
       NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar, NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/charo-hero-sunset-8-layered.mp4', NULL, 'charo-hero-sunset-8-layered.mp4', 'video/mp4', 7720751, 1920, 1620, NULL, NULL,
       NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/charo-hero-sunset-8-poster.jpg', '/api/media/file/charo-hero-sunset-8-poster-480x270.jpg', 'charo-hero-sunset-8-poster.jpg', 'image/jpeg', 179708, 1920, 1080, 50, 50,
       'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/charo-hero-sunset-8-poster-480x270.jpg', 480, 270, 'image/jpeg', 23509, 'charo-hero-sunset-8-poster-480x270.jpg',
       'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/charo-hero-sunset-8-poster-1600x900.jpg', 1600, 900, 'image/jpeg', 153165, 'charo-hero-sunset-8-poster-1600x900.jpg')
   ) AS v
   WHERE NOT EXISTS (SELECT 1 FROM "media" m WHERE m."filename" = v.column3);
   INSERT INTO "media_locales" ("alt", "_locale", "_parent_id")
   SELECT v.alt, v.loc::"_locales", m."id"
   FROM (VALUES ('CHARO en East Cape, Los Cabos', 'es'), ('CHARO at East Cape, Los Cabos', 'en')) AS v(alt, loc)
   CROSS JOIN "media" m
   WHERE m."filename" IN ('charo-hero-sunset-8.mp4', 'charo-hero-sunset-8-layered.mp4', 'charo-hero-sunset-8-poster.jpg')
     AND NOT EXISTS (SELECT 1 FROM "media_locales" l WHERE l."_parent_id" = m."id" AND l."_locale" = v.loc::"_locales");
   UPDATE "home" SET
     "hero_video_id" = COALESCE((SELECT "id" FROM "media" WHERE "filename" = 'charo-hero-sunset-8.mp4' ORDER BY "id" DESC LIMIT 1), "hero_video_id"),
     "hero_layered_video_id" = COALESCE((SELECT "id" FROM "media" WHERE "filename" = 'charo-hero-sunset-8-layered.mp4' ORDER BY "id" DESC LIMIT 1), "hero_layered_video_id"),
     "hero_poster_id" = COALESCE((SELECT "id" FROM "media" WHERE "filename" = 'charo-hero-sunset-8-poster.jpg' ORDER BY "id" DESC LIMIT 1), "hero_poster_id");`)
}

// Back to the 23 s cut.
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "home" SET
     "hero_video_id" = COALESCE((SELECT "id" FROM "media" WHERE "filename" = 'charo-hero-sunset.mp4' ORDER BY "id" DESC LIMIT 1), "hero_video_id"),
     "hero_layered_video_id" = COALESCE((SELECT "id" FROM "media" WHERE "filename" = 'charo-hero-sunset-layered.mp4' ORDER BY "id" DESC LIMIT 1), "hero_layered_video_id"),
     "hero_poster_id" = COALESCE((SELECT "id" FROM "media" WHERE "filename" = 'charo-hero-sunset-poster.jpg' ORDER BY "id" DESC LIMIT 1), "hero_poster_id");
   DELETE FROM "media" WHERE "filename" IN ('charo-hero-sunset-8.mp4', 'charo-hero-sunset-8-layered.mp4', 'charo-hero-sunset-8-poster.jpg');`)
}
