-- Secure historical recipe backups and keep NEXA quota RPCs server-only.
-- The backup tables are retained for recovery, but are not part of the live client API.
ALTER TABLE IF EXISTS public.pulse_recipes_backup_20261229 ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.pulse_recipe_ingredients_backup_20261229 ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.pulse_recipe_steps_backup_20261229 ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.pulse_recipe_favorites_backup_20261229 ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.pulse_recipe_reports_backup_20261229 ENABLE ROW LEVEL SECURITY;

-- Quota reservation is performed only by the authenticated Edge Function
-- using the Supabase service role. Never expose this RPC to browser roles.
DO $nexa$
BEGIN
  IF to_regprocedure('public.pulse_ai_reserve_request(uuid,date,text,integer,integer)') IS NOT NULL THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.pulse_ai_reserve_request(uuid,date,text,integer,integer) FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.pulse_ai_reserve_request(uuid,date,text,integer,integer) TO service_role';
  END IF;
END
$nexa$;