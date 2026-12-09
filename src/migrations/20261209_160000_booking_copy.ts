import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Booking copy: keep only who it is for; the line about writing in for a proposal goes.
// Plain SQL on purpose: going through the Payload API would read the home with
// columns that only a later migration creates.
const next = {
  es: 'Hoteles, eventos privados, marcas y clubes.',
  en: 'Hotels, private events, brands and clubs.',
}
const previous = {
  es: 'Hoteles, eventos privados, marcas y clubes. Contanos fecha, lugar y tipo de evento y te enviamos una propuesta.',
  en: "Hotels, private events, brands and clubs. Share the date, venue and type of event and we'll send you a proposal.",
}

async function apply(db: MigrateUpArgs['db'], body: Record<'es' | 'en', string>) {
  for (const locale of ['es', 'en'] as const) {
    await db.execute(sql`UPDATE "home_locales" SET "contact_body" = ${body[locale]} WHERE "_locale" = ${locale}`)
  }
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await apply(db, next)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await apply(db, previous)
}
