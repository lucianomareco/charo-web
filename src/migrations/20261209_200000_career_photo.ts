import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Screen 3 (career) background: the violet portrait replaces the orange one.
// The new file is uploaded to the media library before deploy; matched by filename
// (production storage stored it as press-violet-2.webp, so both names are accepted).
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "home" SET "screens_scene_image_id" = (SELECT "id" FROM "media" WHERE "filename" IN ('press-violet-1.webp', 'press-violet-2.webp') ORDER BY "id" DESC LIMIT 1)
    WHERE EXISTS (SELECT 1 FROM "media" WHERE "filename" IN ('press-violet-1.webp', 'press-violet-2.webp'));
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "home" SET "screens_scene_image_id" = (SELECT "id" FROM "media" WHERE "filename" = 'press-orange-1.jpg' LIMIT 1);
  `)
}
