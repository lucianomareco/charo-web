import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ADD COLUMN "screens_booking_image_id" integer;
  ALTER TABLE "home" ADD COLUMN "screens_booking_shadow_id" integer;
  ALTER TABLE "home" ADD COLUMN "screens_booking_cutout_id" integer;
  ALTER TABLE "home" ADD CONSTRAINT "home_screens_booking_image_id_media_id_fk" FOREIGN KEY ("screens_booking_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_screens_booking_shadow_id_media_id_fk" FOREIGN KEY ("screens_booking_shadow_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_screens_booking_cutout_id_media_id_fk" FOREIGN KEY ("screens_booking_cutout_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_screens_screens_booking_image_idx" ON "home" USING btree ("screens_booking_image_id");
  CREATE INDEX "home_screens_screens_booking_shadow_idx" ON "home" USING btree ("screens_booking_shadow_id");
  CREATE INDEX "home_screens_screens_booking_cutout_idx" ON "home" USING btree ("screens_booking_cutout_id");`)
  // Start with the purple halo portrait and its two cut-outs, if they are in the library.
  // Production storage adds a -1 to names already used, so both spellings are matched.
  await db.execute(sql`
   UPDATE "home" SET
     "screens_booking_image_id" = (SELECT "id" FROM "media" WHERE "filename" = 'press-cosmic-1.jpg' LIMIT 1),
     "screens_booking_shadow_id" = (SELECT "id" FROM "media" WHERE "filename" IN ('press-cosmic-1-shadow.webp', 'press-cosmic-1-shadow-1.webp') ORDER BY "id" DESC LIMIT 1),
     "screens_booking_cutout_id" = (SELECT "id" FROM "media" WHERE "filename" IN ('press-cosmic-1-cutout.webp', 'press-cosmic-1-cutout-1.webp') ORDER BY "id" DESC LIMIT 1);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" DROP CONSTRAINT "home_screens_booking_image_id_media_id_fk";
  
  ALTER TABLE "home" DROP CONSTRAINT "home_screens_booking_shadow_id_media_id_fk";
  
  ALTER TABLE "home" DROP CONSTRAINT "home_screens_booking_cutout_id_media_id_fk";
  
  DROP INDEX "home_screens_screens_booking_image_idx";
  DROP INDEX "home_screens_screens_booking_shadow_idx";
  DROP INDEX "home_screens_screens_booking_cutout_idx";
  ALTER TABLE "home" DROP COLUMN "screens_booking_image_id";
  ALTER TABLE "home" DROP COLUMN "screens_booking_shadow_id";
  ALTER TABLE "home" DROP COLUMN "screens_booking_cutout_id";`)
}
