import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ADD COLUMN "intro_enabled" boolean DEFAULT true;
  ALTER TABLE "home_locales" ADD COLUMN "intro_statement" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" DROP COLUMN "intro_enabled";
  ALTER TABLE "home_locales" DROP COLUMN "intro_statement";`)
}
