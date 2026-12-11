import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Data: the orbit gallery of the Zodiac page. Fifteen photos (with their 480px
// thumbnails, plus the 1600px size where Payload made one), already uploaded to
// the root of Vercel Blob, become media rows; then the gallery lists them in
// order with the Scorpio Season video (added by the previous migration) last.
// Plain SQL with no parameters: a parameterised query cannot hold several
// statements. Safe to rerun: rows are only added when missing and the gallery
// is rewritten as a whole.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   INSERT INTO "media" ("url", "thumbnail_u_r_l", "filename", "mime_type", "filesize", "width", "height", "focal_x", "focal_y",
     "sizes_thumb_url", "sizes_thumb_width", "sizes_thumb_height", "sizes_thumb_mime_type", "sizes_thumb_filesize", "sizes_thumb_filename",
     "sizes_large_url", "sizes_large_width", "sizes_large_height", "sizes_large_mime_type", "sizes_large_filesize", "sizes_large_filename")
   SELECT v.* FROM (VALUES
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-1.jpg', '/api/media/file/zodiac-orbit-1-480x853.jpg', 'zodiac-orbit-1.jpg', 'image/jpeg', 389834, 1125, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-1-480x853.jpg', 480, 853, 'image/jpeg', 69272, 'zodiac-orbit-1-480x853.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-2.jpg', '/api/media/file/zodiac-orbit-2-480x689.jpg', 'zodiac-orbit-2.jpg', 'image/jpeg', 477720, 1393, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-2-480x689.jpg', 480, 689, 'image/jpeg', 60269, 'zodiac-orbit-2-480x689.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-3.jpg', '/api/media/file/zodiac-orbit-3-480x720.jpg', 'zodiac-orbit-3.jpg', 'image/jpeg', 384358, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-3-480x720.jpg', 480, 720, 'image/jpeg', 31974, 'zodiac-orbit-3-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-4.jpg', '/api/media/file/zodiac-orbit-4-480x720.jpg', 'zodiac-orbit-4.jpg', 'image/jpeg', 332292, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-4-480x720.jpg', 480, 720, 'image/jpeg', 34034, 'zodiac-orbit-4-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-5.jpg', '/api/media/file/zodiac-orbit-5-480x720.jpg', 'zodiac-orbit-5.jpg', 'image/jpeg', 496210, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-5-480x720.jpg', 480, 720, 'image/jpeg', 36489, 'zodiac-orbit-5-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-6.jpg', '/api/media/file/zodiac-orbit-6-480x720.jpg', 'zodiac-orbit-6.jpg', 'image/jpeg', 474638, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-6-480x720.jpg', 480, 720, 'image/jpeg', 51700, 'zodiac-orbit-6-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-7.jpg', '/api/media/file/zodiac-orbit-7-480x720.jpg', 'zodiac-orbit-7.jpg', 'image/jpeg', 334261, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-7-480x720.jpg', 480, 720, 'image/jpeg', 40096, 'zodiac-orbit-7-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-8.jpg', '/api/media/file/zodiac-orbit-8-480x720.jpg', 'zodiac-orbit-8.jpg', 'image/jpeg', 315084, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-8-480x720.jpg', 480, 720, 'image/jpeg', 43991, 'zodiac-orbit-8-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-9.jpg', '/api/media/file/zodiac-orbit-9-480x720.jpg', 'zodiac-orbit-9.jpg', 'image/jpeg', 330844, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-9-480x720.jpg', 480, 720, 'image/jpeg', 22702, 'zodiac-orbit-9-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-10.jpg', '/api/media/file/zodiac-orbit-10-480x720.jpg', 'zodiac-orbit-10.jpg', 'image/jpeg', 176703, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-10-480x720.jpg', 480, 720, 'image/jpeg', 24172, 'zodiac-orbit-10-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-11.jpg', '/api/media/file/zodiac-orbit-11-480x720.jpg', 'zodiac-orbit-11.jpg', 'image/jpeg', 394639, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-11-480x720.jpg', 480, 720, 'image/jpeg', 43593, 'zodiac-orbit-11-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-12.jpg', '/api/media/file/zodiac-orbit-12-480x640.jpg', 'zodiac-orbit-12.jpg', 'image/jpeg', 488723, 1500, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-12-480x640.jpg', 480, 640, 'image/jpeg', 53444, 'zodiac-orbit-12-480x640.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-13.jpg', '/api/media/file/zodiac-orbit-13-480x720.jpg', 'zodiac-orbit-13.jpg', 'image/jpeg', 207315, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-13-480x720.jpg', 480, 720, 'image/jpeg', 28449, 'zodiac-orbit-13-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-14.jpg', '/api/media/file/zodiac-orbit-14-480x720.jpg', 'zodiac-orbit-14.jpg', 'image/jpeg', 347484, 1333, 2000, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-14-480x720.jpg', 480, 720, 'image/jpeg', 42731, 'zodiac-orbit-14-480x720.jpg', NULL::varchar, NULL::numeric, NULL::numeric, NULL::varchar, NULL::numeric, NULL::varchar),
     ('https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-15.jpg', '/api/media/file/zodiac-orbit-15-480x320.jpg', 'zodiac-orbit-15.jpg', 'image/jpeg', 500756, 2000, 1333, 50, 50, 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-15-480x320.jpg', 480, 320, 'image/jpeg', 28709, 'zodiac-orbit-15-480x320.jpg', 'https://ov0yliqfiqzbhsya.public.blob.vercel-storage.com/zodiac-orbit-15-1600x1066.jpg', 1600, 1066, 'image/jpeg', 220596, 'zodiac-orbit-15-1600x1066.jpg')
   ) AS v
   WHERE NOT EXISTS (SELECT 1 FROM "media" m WHERE m."filename" = v.column3);
   INSERT INTO "media_locales" ("alt", "_locale", "_parent_id")
   SELECT v.alt, v.loc::"_locales", m."id"
   FROM (VALUES
     ('zodiac-orbit-1.jpg', 'Público bailando frente a la cabina en The Zodiac Ritual', 'es'), ('zodiac-orbit-1.jpg', 'Crowd dancing in front of the booth at The Zodiac Ritual', 'en'),
     ('zodiac-orbit-2.jpg', 'DJ invitado tocando entre haces de luz', 'es'), ('zodiac-orbit-2.jpg', 'Guest DJ playing through beams of light', 'en'),
     ('zodiac-orbit-3.jpg', 'Tarjetas doradas de The Zodiac Ritual en sobres negros', 'es'), ('zodiac-orbit-3.jpg', 'Gold The Zodiac Ritual cards in black envelopes', 'en'),
     ('zodiac-orbit-4.jpg', 'Tarjetas de The Zodiac Ritual junto a una vela', 'es'), ('zodiac-orbit-4.jpg', 'The Zodiac Ritual cards beside a candle', 'en'),
     ('zodiac-orbit-5.jpg', 'Retrato con maquillaje azul', 'es'), ('zodiac-orbit-5.jpg', 'Portrait with blue makeup', 'en'),
     ('zodiac-orbit-6.jpg', 'Dos performers con máscaras espalda con espalda', 'es'), ('zodiac-orbit-6.jpg', 'Two masked performers back to back', 'en'),
     ('zodiac-orbit-7.jpg', 'Performers con máscaras tomadas de la mano', 'es'), ('zodiac-orbit-7.jpg', 'Masked performers holding hands', 'en'),
     ('zodiac-orbit-8.jpg', 'Asistente entre luces láser', 'es'), ('zodiac-orbit-8.jpg', 'Guest among laser lights', 'en'),
     ('zodiac-orbit-9.jpg', 'Escultura roja con luces de fondo', 'es'), ('zodiac-orbit-9.jpg', 'Red sculpture with lights behind', 'en'),
     ('zodiac-orbit-10.jpg', 'Mano sosteniendo un papel que arde frente al fuego', 'es'), ('zodiac-orbit-10.jpg', 'Hand holding a burning paper in front of the fire', 'en'),
     ('zodiac-orbit-11.jpg', 'Performers con alas doradas bajo luz roja', 'es'), ('zodiac-orbit-11.jpg', 'Performers with golden wings under red light', 'en'),
     ('zodiac-orbit-12.jpg', 'DJ en la cabina frente a una proyección roja', 'es'), ('zodiac-orbit-12.jpg', 'DJ in the booth before a red projection', 'en'),
     ('zodiac-orbit-13.jpg', 'Performer junto a un fuego ritual', 'es'), ('zodiac-orbit-13.jpg', 'Performer beside a ritual fire', 'en'),
     ('zodiac-orbit-14.jpg', 'Bailarina con abanicos de seda bajo luz naranja', 'es'), ('zodiac-orbit-14.jpg', 'Dancer with silk fans under orange light', 'en'),
     ('zodiac-orbit-15.jpg', 'Escenario iluminado en rojo con el público', 'es'), ('zodiac-orbit-15.jpg', 'Stage lit in red with the crowd', 'en')
   ) AS v(fn, alt, loc)
   JOIN "media" m ON m."filename" = v.fn
   WHERE NOT EXISTS (SELECT 1 FROM "media_locales" l WHERE l."_parent_id" = m."id" AND l."_locale" = v.loc::"_locales");
   DELETE FROM "home_rels" WHERE "path" = 'production.orbit';
   INSERT INTO "home_rels" ("order", "parent_id", "path", "media_id")
   SELECT v.ord, h."id", 'production.orbit', (SELECT m."id" FROM "media" m WHERE m."filename" = v.fn ORDER BY m."id" DESC LIMIT 1)
   FROM (VALUES
     ('zodiac-orbit-1.jpg', 1),
     ('zodiac-orbit-2.jpg', 2),
     ('zodiac-orbit-3.jpg', 3),
     ('zodiac-orbit-4.jpg', 4),
     ('zodiac-orbit-5.jpg', 5),
     ('zodiac-orbit-6.jpg', 6),
     ('zodiac-orbit-7.jpg', 7),
     ('zodiac-orbit-8.jpg', 8),
     ('zodiac-orbit-9.jpg', 9),
     ('zodiac-orbit-10.jpg', 10),
     ('zodiac-orbit-11.jpg', 11),
     ('zodiac-orbit-12.jpg', 12),
     ('zodiac-orbit-13.jpg', 13),
     ('zodiac-orbit-14.jpg', 14),
     ('zodiac-orbit-15.jpg', 15),
     ('zodiac-scorpio-season.mp4', 16)
   ) AS v(fn, ord)
   CROSS JOIN (SELECT "id" FROM "home" ORDER BY "id" LIMIT 1) h
   WHERE EXISTS (SELECT 1 FROM "media" m WHERE m."filename" = v.fn);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DELETE FROM "home_rels" WHERE "path" = 'production.orbit';
   DELETE FROM "media" WHERE "filename" IN ('zodiac-orbit-1.jpg', 'zodiac-orbit-2.jpg', 'zodiac-orbit-3.jpg', 'zodiac-orbit-4.jpg', 'zodiac-orbit-5.jpg', 'zodiac-orbit-6.jpg', 'zodiac-orbit-7.jpg', 'zodiac-orbit-8.jpg', 'zodiac-orbit-9.jpg', 'zodiac-orbit-10.jpg', 'zodiac-orbit-11.jpg', 'zodiac-orbit-12.jpg', 'zodiac-orbit-13.jpg', 'zodiac-orbit-14.jpg', 'zodiac-orbit-15.jpg');`)
}
