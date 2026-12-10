import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Site texts (Ajustes generales → Textos del sitio): one localized column per
// interface label, filled with the labels the site used until now, so the
// admin shows them ready to edit in Spanish and English.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "site_locales" ADD COLUMN "texts_nav_bio" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_nav_zodiac" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_nav_gallery" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_nav_booking" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_home" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_menu" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_close" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_music_on" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_music_off" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_intro_tap" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_intro_skip" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_scroll" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_bio_lead" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_follow_her" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_platform_instagram" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_platform_youtube" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_platform_soundcloud" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_platform_spotify" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_full_bio" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_screen_bio" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_trusted" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_counts_residencies" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_counts_hotels" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_counts_brands" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_counts_shows" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_see_more" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_more" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_career_cta" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_cards_zodiac" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_zodiac_cta" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_screen_booking" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_bio_title" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_listen" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_nav_career" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_hotels" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_shows" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_brands" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_read_more" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_book_now" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_zodiac_title" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_editions" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_follow_zodiac" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_back" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_back_short" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_next" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_rights" varchar;
  INSERT INTO "site_locales" ("_locale", "_parent_id") SELECT 'es', "id" FROM "site" WHERE NOT EXISTS (SELECT 1 FROM "site_locales" WHERE "_locale" = 'es');
  UPDATE "site_locales" SET
      "texts_nav_bio" = 'Bio',
      "texts_nav_zodiac" = 'Zodiac',
      "texts_nav_gallery" = 'Galería',
      "texts_nav_booking" = 'Booking',
      "texts_home" = 'Inicio',
      "texts_menu" = 'Menú',
      "texts_close" = 'Cerrar',
      "texts_music_on" = 'Escuchar el set',
      "texts_music_off" = 'Pausar música',
      "texts_intro_tap" = 'Tocá para escuchar',
      "texts_intro_skip" = 'Saltar intro',
      "texts_scroll" = 'Scroll',
      "texts_bio_lead" = 'Residencias en hoteles de lujo, eventos privados y activaciones de marca.',
      "texts_follow_her" = 'Redes',
      "texts_platform_instagram" = 'Día a día',
      "texts_platform_youtube" = 'Sets completos',
      "texts_platform_soundcloud" = 'Mixes y sets',
      "texts_platform_spotify" = 'Playlists',
      "texts_full_bio" = 'Leer bio',
      "texts_screen_bio" = 'Bio',
      "texts_trusted" = 'Confían en ella',
      "texts_counts_residencies" = 'Residencias',
      "texts_counts_hotels" = 'Hoteles',
      "texts_counts_brands" = 'Marcas',
      "texts_counts_shows" = 'Presentaciones',
      "texts_see_more" = 'Ver más',
      "texts_more" = 'más',
      "texts_career_cta" = 'Ver trayectoria',
      "texts_cards_zodiac" = 'The Zodiac Ritual',
      "texts_zodiac_cta" = 'Ver ediciones',
      "texts_screen_booking" = 'Booking',
      "texts_bio_title" = 'Historia, sonido y *visión*.',
      "texts_listen" = 'Escuchá',
      "texts_nav_career" = 'Trayectoria',
      "texts_hotels" = 'Hoteles',
      "texts_shows" = 'Presentaciones',
      "texts_brands" = 'Marcas',
      "texts_read_more" = 'Leer nota',
      "texts_book_now" = 'Consultar fecha',
      "texts_zodiac_title" = 'The Zodiac *Ritual*.',
      "texts_editions" = 'Ediciones',
      "texts_follow_zodiac" = 'Seguir a The Zodiac Ritual',
      "texts_back" = 'Volver al inicio',
      "texts_back_short" = 'Volver',
      "texts_next" = 'Siguiente',
      "texts_rights" = 'Todos los derechos reservados'
    WHERE "_locale" = 'es';
  INSERT INTO "site_locales" ("_locale", "_parent_id") SELECT 'en', "id" FROM "site" WHERE NOT EXISTS (SELECT 1 FROM "site_locales" WHERE "_locale" = 'en');
  UPDATE "site_locales" SET
      "texts_nav_bio" = 'Bio',
      "texts_nav_zodiac" = 'Zodiac',
      "texts_nav_gallery" = 'Gallery',
      "texts_nav_booking" = 'Booking',
      "texts_home" = 'Home',
      "texts_menu" = 'Menu',
      "texts_close" = 'Close',
      "texts_music_on" = 'Play the set',
      "texts_music_off" = 'Pause music',
      "texts_intro_tap" = 'Tap to listen',
      "texts_intro_skip" = 'Skip intro',
      "texts_scroll" = 'Scroll',
      "texts_bio_lead" = 'Luxury hotel residencies, private events and brand activations.',
      "texts_follow_her" = 'Socials',
      "texts_platform_instagram" = 'Day to day',
      "texts_platform_youtube" = 'Full sets',
      "texts_platform_soundcloud" = 'Mixes & sets',
      "texts_platform_spotify" = 'Playlists',
      "texts_full_bio" = 'Read bio',
      "texts_screen_bio" = 'Bio',
      "texts_trusted" = 'Trusted by',
      "texts_counts_residencies" = 'Residencies',
      "texts_counts_hotels" = 'Hotels',
      "texts_counts_brands" = 'Brands',
      "texts_counts_shows" = 'Shows',
      "texts_see_more" = 'See more',
      "texts_more" = 'more',
      "texts_career_cta" = 'See her career',
      "texts_cards_zodiac" = 'The Zodiac Ritual',
      "texts_zodiac_cta" = 'See the editions',
      "texts_screen_booking" = 'Booking',
      "texts_bio_title" = 'Story, sound and *vision*.',
      "texts_listen" = 'Listen',
      "texts_nav_career" = 'Career',
      "texts_hotels" = 'Hotels',
      "texts_shows" = 'Shows',
      "texts_brands" = 'Brands',
      "texts_read_more" = 'Read article',
      "texts_book_now" = 'Check a date',
      "texts_zodiac_title" = 'The Zodiac *Ritual*.',
      "texts_editions" = 'Editions',
      "texts_follow_zodiac" = 'Follow The Zodiac Ritual',
      "texts_back" = 'Back home',
      "texts_back_short" = 'Back',
      "texts_next" = 'Next',
      "texts_rights" = 'All rights reserved'
    WHERE "_locale" = 'en';
  -- The home's long lines that were still empty (the site showed built-in text): fill them so they can be edited.
  UPDATE "home_locales" SET "screens_charo" = 'House de líneas finas y *grooveras*, de Buenos Aires a Los Cabos.' WHERE "_locale" = 'es' AND COALESCE("screens_charo", '') = '';
  UPDATE "home_locales" SET "screens_zodiac" = '*The Zodiac Ritual*: su ciclo de eventos guiado por los astros.' WHERE "_locale" = 'es' AND COALESCE("screens_zodiac", '') = '';
  UPDATE "home_locales" SET "screens_booking" = 'Consultá *disponibilidad* para tu evento.' WHERE "_locale" = 'es' AND COALESCE("screens_booking", '') = '';
  UPDATE "home_locales" SET "intro_statement" = 'Música para el momento en que el sol *se va* y empieza la noche.' WHERE "_locale" = 'es' AND COALESCE("intro_statement", '') = '';
  UPDATE "home_locales" SET "screens_charo" = 'House with fine, *groovy* lines, from Buenos Aires to Los Cabos.' WHERE "_locale" = 'en' AND COALESCE("screens_charo", '') = '';
  UPDATE "home_locales" SET "screens_zodiac" = '*The Zodiac Ritual*: her event series guided by the stars.' WHERE "_locale" = 'en' AND COALESCE("screens_zodiac", '') = '';
  UPDATE "home_locales" SET "screens_booking" = 'Check *availability* for your event.' WHERE "_locale" = 'en' AND COALESCE("screens_booking", '') = '';
  UPDATE "home_locales" SET "intro_statement" = 'Music for the moment the sun *goes down* and the night begins.' WHERE "_locale" = 'en' AND COALESCE("intro_statement", '') = '';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "site_locales" DROP COLUMN "texts_nav_bio";
  ALTER TABLE "site_locales" DROP COLUMN "texts_nav_zodiac";
  ALTER TABLE "site_locales" DROP COLUMN "texts_nav_gallery";
  ALTER TABLE "site_locales" DROP COLUMN "texts_nav_booking";
  ALTER TABLE "site_locales" DROP COLUMN "texts_home";
  ALTER TABLE "site_locales" DROP COLUMN "texts_menu";
  ALTER TABLE "site_locales" DROP COLUMN "texts_close";
  ALTER TABLE "site_locales" DROP COLUMN "texts_music_on";
  ALTER TABLE "site_locales" DROP COLUMN "texts_music_off";
  ALTER TABLE "site_locales" DROP COLUMN "texts_intro_tap";
  ALTER TABLE "site_locales" DROP COLUMN "texts_intro_skip";
  ALTER TABLE "site_locales" DROP COLUMN "texts_scroll";
  ALTER TABLE "site_locales" DROP COLUMN "texts_bio_lead";
  ALTER TABLE "site_locales" DROP COLUMN "texts_follow_her";
  ALTER TABLE "site_locales" DROP COLUMN "texts_platform_instagram";
  ALTER TABLE "site_locales" DROP COLUMN "texts_platform_youtube";
  ALTER TABLE "site_locales" DROP COLUMN "texts_platform_soundcloud";
  ALTER TABLE "site_locales" DROP COLUMN "texts_platform_spotify";
  ALTER TABLE "site_locales" DROP COLUMN "texts_full_bio";
  ALTER TABLE "site_locales" DROP COLUMN "texts_screen_bio";
  ALTER TABLE "site_locales" DROP COLUMN "texts_trusted";
  ALTER TABLE "site_locales" DROP COLUMN "texts_counts_residencies";
  ALTER TABLE "site_locales" DROP COLUMN "texts_counts_hotels";
  ALTER TABLE "site_locales" DROP COLUMN "texts_counts_brands";
  ALTER TABLE "site_locales" DROP COLUMN "texts_counts_shows";
  ALTER TABLE "site_locales" DROP COLUMN "texts_see_more";
  ALTER TABLE "site_locales" DROP COLUMN "texts_more";
  ALTER TABLE "site_locales" DROP COLUMN "texts_career_cta";
  ALTER TABLE "site_locales" DROP COLUMN "texts_cards_zodiac";
  ALTER TABLE "site_locales" DROP COLUMN "texts_zodiac_cta";
  ALTER TABLE "site_locales" DROP COLUMN "texts_screen_booking";
  ALTER TABLE "site_locales" DROP COLUMN "texts_bio_title";
  ALTER TABLE "site_locales" DROP COLUMN "texts_listen";
  ALTER TABLE "site_locales" DROP COLUMN "texts_nav_career";
  ALTER TABLE "site_locales" DROP COLUMN "texts_hotels";
  ALTER TABLE "site_locales" DROP COLUMN "texts_shows";
  ALTER TABLE "site_locales" DROP COLUMN "texts_brands";
  ALTER TABLE "site_locales" DROP COLUMN "texts_read_more";
  ALTER TABLE "site_locales" DROP COLUMN "texts_book_now";
  ALTER TABLE "site_locales" DROP COLUMN "texts_zodiac_title";
  ALTER TABLE "site_locales" DROP COLUMN "texts_editions";
  ALTER TABLE "site_locales" DROP COLUMN "texts_follow_zodiac";
  ALTER TABLE "site_locales" DROP COLUMN "texts_back";
  ALTER TABLE "site_locales" DROP COLUMN "texts_back_short";
  ALTER TABLE "site_locales" DROP COLUMN "texts_next";
  ALTER TABLE "site_locales" DROP COLUMN "texts_rights";
  `)
}
