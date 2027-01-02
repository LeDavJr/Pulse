-- Enforce the NEXA request allowance in the database:
-- 50 requests during the Stripe trial, 300 during an active paid period.
create or replace function public.pulse_ai_reserve_request(
  p_user_id uuid, p_period_start date, p_kind text,
  p_estimated_input integer, p_estimated_output integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_updated integer;
  v_request_limit integer := 300;
  v_entitlement_status text;
begin
  if p_kind not in ('standard','analysis') then return false; end if;
  if p_estimated_input < 0 or p_estimated_output < 0 then return false; end if;

  select status into v_entitlement_status
  from public.pulse_ai_entitlements
  where user_id = p_user_id;

  if v_entitlement_status = 'trial' then
    v_request_limit := 50;
  end if;

  insert into public.pulse_ai_monthly_usage(user_id, period_start)
  values (p_user_id, p_period_start)
  on conflict (user_id, period_start) do nothing;

  update public.pulse_ai_monthly_usage
  set requests_used = requests_used + 1,
      analyses_used = analyses_used + case when p_kind = 'analysis' then 1 else 0 end,
      input_tokens = input_tokens + p_estimated_input,
      output_tokens = output_tokens + p_estimated_output,
      updated_at = now()
  where user_id = p_user_id
    and period_start = p_period_start
    and requests_used < v_request_limit
    and (p_kind <> 'analysis' or analyses_used < 20)
    and input_tokens + p_estimated_input <= 2000000
    and output_tokens + p_estimated_output <= 300000;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$function$;

revoke all on function public.pulse_ai_reserve_request(uuid,date,text,integer,integer) from public, anon, authenticated;
grant execute on function public.pulse_ai_reserve_request(uuid,date,text,integer,integer) to service_role;
