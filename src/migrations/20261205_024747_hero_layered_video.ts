import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" ADD COLUMN "hero_layered_video_id" integer;
  ALTER TABLE "home" ADD CONSTRAINT "home_hero_layered_video_id_media_id_fk" FOREIGN KEY ("hero_layered_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_hero_hero_layered_video_idx" ON "home" USING btree ("hero_layered_video_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home" DROP CONSTRAINT "home_hero_layered_video_id_media_id_fk";
  
  DROP INDEX "home_hero_hero_layered_video_idx";
  ALTER TABLE "home" DROP COLUMN "hero_layered_video_id";`)
}
