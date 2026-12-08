import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_palette_preset" AS ENUM('nocheRosa', 'atardecer', 'ritual', 'custom');
  ALTER TABLE "site" ADD COLUMN "palette_preset" "enum_site_palette_preset" DEFAULT 'nocheRosa' NOT NULL;
  ALTER TABLE "site" ADD COLUMN "palette_night" varchar;
  ALTER TABLE "site" ADD COLUMN "palette_paper" varchar;
  ALTER TABLE "site" ADD COLUMN "palette_primary" varchar;
  ALTER TABLE "site" ADD COLUMN "palette_deep" varchar;
  ALTER TABLE "site" ADD COLUMN "palette_accent" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site" DROP COLUMN "palette_preset";
  ALTER TABLE "site" DROP COLUMN "palette_night";
  ALTER TABLE "site" DROP COLUMN "palette_paper";
  ALTER TABLE "site" DROP COLUMN "palette_primary";
  ALTER TABLE "site" DROP COLUMN "palette_deep";
  ALTER TABLE "site" DROP COLUMN "palette_accent";
  DROP TYPE "public"."enum_site_palette_preset";`)
}
