import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Schema: a switch for the dot screen over the Bio and Zodiac covers. They
// start as today: dots on the Bio cover, none on the Zodiac one.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ADD COLUMN IF NOT EXISTS "bio_cover_dots" boolean DEFAULT true;
   ALTER TABLE "home" ADD COLUMN IF NOT EXISTS "production_cover_dots" boolean DEFAULT false;
   UPDATE "home" SET "bio_cover_dots" = COALESCE("bio_cover_dots", true), "production_cover_dots" = COALESCE("production_cover_dots", false);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" DROP COLUMN IF EXISTS "bio_cover_dots";
   ALTER TABLE "home" DROP COLUMN IF EXISTS "production_cover_dots";`)
}
