import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ADD COLUMN "screens_scene_image_id" integer;
  ALTER TABLE "home" ADD CONSTRAINT "home_screens_scene_image_id_media_id_fk" FOREIGN KEY ("screens_scene_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_screens_screens_scene_image_idx" ON "home" USING btree ("screens_scene_image_id");`)
  // Start with the orange back-lit portrait, if it is in the library.
  await db.execute(sql`
   UPDATE "home" SET "screens_scene_image_id" = (SELECT "id" FROM "media" WHERE "filename" = 'press-orange-1.jpg' LIMIT 1);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" DROP CONSTRAINT "home_screens_scene_image_id_media_id_fk";
  
  DROP INDEX "home_screens_screens_scene_image_idx";
  ALTER TABLE "home" DROP COLUMN "screens_scene_image_id";`)
}
