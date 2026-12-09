import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

// Booking copy: keep only who it is for; the line about writing in for a proposal goes.
const next = {
  es: 'Hoteles, eventos privados, marcas y clubes.',
  en: 'Hotels, private events, brands and clubs.',
}
const previous = {
  es: 'Hoteles, eventos privados, marcas y clubes. Contanos fecha, lugar y tipo de evento y te enviamos una propuesta.',
  en: "Hotels, private events, brands and clubs. Share the date, venue and type of event and we'll send you a proposal.",
}

async function apply({ payload, req }: Pick<MigrateUpArgs, 'payload' | 'req'>, body: Record<'es' | 'en', string>) {
  for (const locale of ['es', 'en'] as const) {
    // The group is sent whole (read back first) so its heading stays.
    const home = (await payload.findGlobal({ slug: 'home', locale, depth: 0, req })) as any
    await payload.updateGlobal({
      slug: 'home',
      locale,
      depth: 0,
      req,
      context: { disableRevalidate: true },
      data: { contact: { ...home.contact, body: body[locale] } } as never,
    })
  }
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await apply({ payload, req }, next)
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await apply({ payload, req }, previous)
}
