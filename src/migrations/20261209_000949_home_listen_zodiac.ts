import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ADD COLUMN "screens_zodiac_image_id" integer;
  ALTER TABLE "home_locales" ADD COLUMN "screens_listen" varchar;
  ALTER TABLE "home_locales" ADD COLUMN "screens_zodiac" varchar;
  ALTER TABLE "home" ADD CONSTRAINT "home_screens_zodiac_image_id_media_id_fk" FOREIGN KEY ("screens_zodiac_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_screens_screens_zodiac_image_idx" ON "home" USING btree ("screens_zodiac_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" DROP CONSTRAINT "home_screens_zodiac_image_id_media_id_fk";
  
  DROP INDEX "home_screens_screens_zodiac_image_idx";
  ALTER TABLE "home" DROP COLUMN "screens_zodiac_image_id";
  ALTER TABLE "home_locales" DROP COLUMN "screens_listen";
  ALTER TABLE "home_locales" DROP COLUMN "screens_zodiac";`)
}
