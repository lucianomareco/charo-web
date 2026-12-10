import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Palette: the violet primary and pink accent chosen locally (custom preset;
// deep, night and paper stay on the defaults).
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "site" SET
      "palette_preset" = 'custom',
      "palette_primary" = '#280042',
      "palette_accent" = '#B30766',
      "palette_deep" = NULL,
      "palette_night" = NULL,
      "palette_paper" = NULL;
  `)
}

// Back to the default "Noche rosa" palette, which production had before.
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "site" SET
      "palette_preset" = 'nocheRosa',
      "palette_primary" = NULL,
      "palette_accent" = NULL,
      "palette_deep" = NULL,
      "palette_night" = NULL,
      "palette_paper" = NULL;
  `)
}
