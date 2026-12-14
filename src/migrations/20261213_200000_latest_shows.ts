import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Schema: a closing line after the Bio shows list ("+ otros"). Content: the
// shows title becomes "Últimas presentaciones" / "Latest shows" where it
// still has the old default, and the closing line starts filled in.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_locales" ADD COLUMN IF NOT EXISTS "career_shows_more" varchar;
   UPDATE "home_locales" SET "career_heading" = 'Últimas presentaciones'
     WHERE "_locale" = 'es' AND ("career_heading" IS NULL OR "career_heading" = 'Presentaciones');
   UPDATE "home_locales" SET "career_heading" = 'Latest shows'
     WHERE "_locale" = 'en' AND ("career_heading" IS NULL OR "career_heading" = 'Shows');
   UPDATE "home_locales" SET "career_shows_more" = '+ otros' WHERE "_locale" = 'es' AND "career_shows_more" IS NULL;
   UPDATE "home_locales" SET "career_shows_more" = '+ more' WHERE "_locale" = 'en' AND "career_shows_more" IS NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_locales" DROP COLUMN IF EXISTS "career_shows_more";
   UPDATE "home_locales" SET "career_heading" = 'Presentaciones' WHERE "_locale" = 'es' AND "career_heading" = 'Últimas presentaciones';
   UPDATE "home_locales" SET "career_heading" = 'Shows' WHERE "_locale" = 'en' AND "career_heading" = 'Latest shows';`)
}
