import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_locales" ADD COLUMN "screens_charo" varchar;
  ALTER TABLE "home_locales" ADD COLUMN "screens_scene" varchar;
  ALTER TABLE "home_locales" ADD COLUMN "screens_booking" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_locales" DROP COLUMN "screens_charo";
  ALTER TABLE "home_locales" DROP COLUMN "screens_scene";
  ALTER TABLE "home_locales" DROP COLUMN "screens_booking";`)
}
