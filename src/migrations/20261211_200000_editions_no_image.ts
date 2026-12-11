import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Schema: the Zodiac editions lose their photo. The home Zodiac reel and the
// Zodiac page now take their pictures from the Zodiac gallery
// (production.orbit). Only the links go; the photos stay in Media.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_production_editions" DROP CONSTRAINT IF EXISTS "home_production_editions_image_id_media_id_fk";
   DROP INDEX IF EXISTS "home_production_editions_image_idx";
   ALTER TABLE "home_production_editions" DROP COLUMN IF EXISTS "image_id";`)
}

// The column comes back empty: the old links are not restored.
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_production_editions" ADD COLUMN IF NOT EXISTS "image_id" integer;
   ALTER TABLE "home_production_editions" ADD CONSTRAINT "home_production_editions_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   CREATE INDEX IF NOT EXISTS "home_production_editions_image_idx" ON "home_production_editions" USING btree ("image_id");`)
}
