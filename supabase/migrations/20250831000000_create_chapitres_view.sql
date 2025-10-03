-- Migration: create a read-only view `public.chapitres` that maps the existing
-- `public.chapters` table (English) to the French table shape expected by the
-- application. This is non-destructive and fixes SELECT queries that reference
-- public.chapitres when the real table is named `chapters` in the database.

CREATE OR REPLACE VIEW public.chapitres AS
SELECT
  c.id,
  c.title        AS titre,
  COALESCE(c.description, NULL)::text   AS description,
  -- Expose subject_id directement comme subject pour éviter de dépendre de la table `matieres`.
  c.subject_id::text AS subject,
  c.class_level  AS level,
  NULL::integer AS ordre,
  -- chapters table doesn't include created_at in this schema; expose NULL instead
  NULL::timestamptz AS created_at,
  c.teacher_id AS enseignant_id
FROM public.chapters c;

-- Note: this view is read-only. If your application needs to INSERT/UPDATE
-- chapters via the `chapitres` name, either update the app to use `chapters`
-- or create a real `public.chapitres` table and synchronize data instead of
-- using a view.
