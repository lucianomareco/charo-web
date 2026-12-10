import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Live sets gallery: Página principal → Música → Sets, a list of YouTube or
// SoundCloud links with an optional title and place per language. The single
// YouTube link the site used until now becomes the first set. Also adds the two
// new interface texts (play button and previous arrow, for screen readers).
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "home_music_sets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL
  );
  CREATE TABLE "home_music_sets_locales" (
  	"title" varchar,
  	"place" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  ALTER TABLE "home_music_sets" ADD CONSTRAINT "home_music_sets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_music_sets_locales" ADD CONSTRAINT "home_music_sets_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_music_sets"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_music_sets_order_idx" ON "home_music_sets" USING btree ("_order");
  CREATE INDEX "home_music_sets_parent_id_idx" ON "home_music_sets" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "home_music_sets_locales_locale_parent_id_unique" ON "home_music_sets_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_music_sets_locales_parent_id_idx" ON "home_music_sets_locales" USING btree ("_parent_id");

  INSERT INTO "home_music_sets" ("_order", "_parent_id", "id", "url")
  SELECT 1, "id", substr(md5(random()::text), 1, 24), "music_youtube_url"
  FROM "home"
  WHERE coalesce("music_youtube_url", '') <> '';

  ALTER TABLE "site_locales" ADD COLUMN "texts_set_play" varchar;
  ALTER TABLE "site_locales" ADD COLUMN "texts_set_prev" varchar;
  UPDATE "site_locales" SET "texts_set_play" = 'Reproducir', "texts_set_prev" = 'Anterior' WHERE "_locale" = 'es';
  UPDATE "site_locales" SET "texts_set_play" = 'Play', "texts_set_prev" = 'Previous' WHERE "_locale" = 'en';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "home_music_sets_locales" CASCADE;
  DROP TABLE "home_music_sets" CASCADE;
  ALTER TABLE "site_locales" DROP COLUMN "texts_set_play";
  ALTER TABLE "site_locales" DROP COLUMN "texts_set_prev";
  `)
}
