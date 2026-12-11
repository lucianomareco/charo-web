import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Schema: the Bio and Zodiac pages get an editable cover (photo or video, plus
// an optional vertical version for phones) and editable lines over it. All
// empty by default: the pages keep their current cover and lines until set.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ADD COLUMN IF NOT EXISTS "bio_cover_id" integer;
   ALTER TABLE "home" ADD COLUMN IF NOT EXISTS "bio_cover_mobile_id" integer;
   ALTER TABLE "home" ADD COLUMN IF NOT EXISTS "production_cover_id" integer;
   ALTER TABLE "home" ADD COLUMN IF NOT EXISTS "production_cover_mobile_id" integer;
   ALTER TABLE "home_locales" ADD COLUMN IF NOT EXISTS "bio_cover_facts" varchar;
   ALTER TABLE "home_locales" ADD COLUMN IF NOT EXISTS "production_cover_facts" varchar;
   ALTER TABLE "home" DROP CONSTRAINT IF EXISTS "home_bio_cover_id_media_id_fk";
   ALTER TABLE "home" ADD CONSTRAINT "home_bio_cover_id_media_id_fk" FOREIGN KEY ("bio_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "home" DROP CONSTRAINT IF EXISTS "home_bio_cover_mobile_id_media_id_fk";
   ALTER TABLE "home" ADD CONSTRAINT "home_bio_cover_mobile_id_media_id_fk" FOREIGN KEY ("bio_cover_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "home" DROP CONSTRAINT IF EXISTS "home_production_cover_id_media_id_fk";
   ALTER TABLE "home" ADD CONSTRAINT "home_production_cover_id_media_id_fk" FOREIGN KEY ("production_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "home" DROP CONSTRAINT IF EXISTS "home_production_cover_mobile_id_media_id_fk";
   ALTER TABLE "home" ADD CONSTRAINT "home_production_cover_mobile_id_media_id_fk" FOREIGN KEY ("production_cover_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   CREATE INDEX IF NOT EXISTS "home_bio_bio_cover_idx" ON "home" USING btree ("bio_cover_id");
   CREATE INDEX IF NOT EXISTS "home_bio_bio_cover_mobile_idx" ON "home" USING btree ("bio_cover_mobile_id");
   CREATE INDEX IF NOT EXISTS "home_production_production_cover_idx" ON "home" USING btree ("production_cover_id");
   CREATE INDEX IF NOT EXISTS "home_production_production_cover_mobile_idx" ON "home" USING btree ("production_cover_mobile_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" DROP CONSTRAINT IF EXISTS "home_bio_cover_id_media_id_fk";
   ALTER TABLE "home" DROP CONSTRAINT IF EXISTS "home_bio_cover_mobile_id_media_id_fk";
   ALTER TABLE "home" DROP CONSTRAINT IF EXISTS "home_production_cover_id_media_id_fk";
   ALTER TABLE "home" DROP CONSTRAINT IF EXISTS "home_production_cover_mobile_id_media_id_fk";
   DROP INDEX IF EXISTS "home_bio_bio_cover_idx";
   DROP INDEX IF EXISTS "home_bio_bio_cover_mobile_idx";
   DROP INDEX IF EXISTS "home_production_production_cover_idx";
   DROP INDEX IF EXISTS "home_production_production_cover_mobile_idx";
   ALTER TABLE "home" DROP COLUMN IF EXISTS "bio_cover_id";
   ALTER TABLE "home" DROP COLUMN IF EXISTS "bio_cover_mobile_id";
   ALTER TABLE "home" DROP COLUMN IF EXISTS "production_cover_id";
   ALTER TABLE "home" DROP COLUMN IF EXISTS "production_cover_mobile_id";
   ALTER TABLE "home_locales" DROP COLUMN IF EXISTS "bio_cover_facts";
   ALTER TABLE "home_locales" DROP COLUMN IF EXISTS "production_cover_facts";`)
}
