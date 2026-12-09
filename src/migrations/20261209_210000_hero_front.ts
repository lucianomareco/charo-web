import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Hero: only the front shot of the set (11 s loop, its last second fading into
// the first so the restart is smooth), in both the plain and the
// layered video, with a poster from its first frame. The files are uploaded to
// the media library before deploy and matched by filename; any that is missing
// leaves the current one in place.
// Production storage adds a -1 to names it has seen, so "x.mp4" also matches "x-1.mp4".
const pick = (file: string) => {
  const suffixed = file.replace(/(\.[a-z0-9]+)$/, '-1$1')
  return sql`(SELECT "id" FROM "media" WHERE "filename" IN (${file}, ${suffixed}) ORDER BY "id" DESC LIMIT 1)`
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "home" SET
      "hero_video_id" = COALESCE(${pick('charo-hero-front.mp4')}, "hero_video_id"),
      "hero_layered_video_id" = COALESCE(${pick('charo-hero-layered-front.mp4')}, "hero_layered_video_id"),
      "hero_poster_id" = COALESCE(${pick('charo-hero-front-poster.jpg')}, "hero_poster_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "home" SET
      "hero_video_id" = COALESCE(${pick('charo-hero-1.mp4')}, "hero_video_id"),
      "hero_layered_video_id" = COALESCE(${pick('charo-hero-layered-hd.mp4')}, "hero_layered_video_id"),
      "hero_poster_id" = COALESCE(${pick('charo-hero-poster-1.jpg')}, "hero_poster_id");
  `)
}
