-- NEXA: reproducible schema snapshot for the Coach IA quota subsystem.
-- Idempotent on projects where the earlier NEXA migrations have already run.

create table if not exists public.pulse_ai_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'inactive'
    check (status in ('inactive','trial','active','past_due','canceled')),
  plan text not null default 'premium',
  current_period_start timestamptz,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.pulse_ai_monthly_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  period_start date not null,
  requests_used integer not null default 0 check (requests_used >= 0),
  analyses_used integer not null default 0 check (analyses_used >= 0),
  input_tokens bigint not null default 0 check (input_tokens >= 0),
  output_tokens bigint not null default 0 check (output_tokens >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, period_start)
);

create table if not exists public.pulse_ai_usage_events (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  period_start date not null,
  request_kind text not null check (request_kind in ('standard','analysis')),
  model text not null,
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0),
  created_at timestamptz not null default now()
);

create index if not exists pulse_ai_usage_events_user_period_idx
  on public.pulse_ai_usage_events (user_id, period_start, created_at desc);

alter table public.pulse_ai_entitlements enable row level security;
alter table public.pulse_ai_monthly_usage enable row level security;
alter table public.pulse_ai_usage_events enable row level security;

revoke all on table public.pulse_ai_entitlements from public, anon, authenticated;
revoke all on table public.pulse_ai_monthly_usage from public, anon, authenticated;
revoke all on table public.pulse_ai_usage_events from public, anon, authenticated;
grant all on table public.pulse_ai_entitlements to service_role;
grant all on table public.pulse_ai_monthly_usage to service_role;
grant all on table public.pulse_ai_usage_events to service_role;
grant usage, select on sequence public.pulse_ai_usage_events_id_seq to service_role;

create or replace function public.pulse_ai_reserve_request(
  p_user_id uuid, p_period_start date, p_kind text,
  p_estimated_input integer, p_estimated_output integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare v_updated integer;
begin
  if p_kind not in ('standard','analysis') then return false; end if;
  if p_estimated_input < 0 or p_estimated_output < 0 then return false; end if;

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
    and requests_used < 300
    and (p_kind <> 'analysis' or analyses_used < 20)
    and input_tokens + p_estimated_input <= 2000000
    and output_tokens + p_estimated_output <= 300000;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$function$;

create or replace function public.pulse_ai_release_request(
  p_user_id uuid, p_period_start date, p_kind text,
  p_estimated_input integer, p_estimated_output integer
) returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
  update public.pulse_ai_monthly_usage
  set requests_used = greatest(0, requests_used - 1),
      analyses_used = greatest(0, analyses_used - case when p_kind = 'analysis' then 1 else 0 end),
      input_tokens = greatest(0, input_tokens - greatest(0, p_estimated_input)),
      output_tokens = greatest(0, output_tokens - greatest(0, p_estimated_output)),
      updated_at = now()
  where user_id = p_user_id and period_start = p_period_start;
end;
$function$;

create or replace function public.pulse_ai_record_usage(
  p_user_id uuid, p_period_start date, p_kind text, p_model text,
  p_input_tokens integer, p_output_tokens integer,
  p_estimated_input integer, p_estimated_output integer
) returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
  update public.pulse_ai_monthly_usage
  set input_tokens = greatest(0, input_tokens - greatest(0, p_estimated_input)) + greatest(0, p_input_tokens),
      output_tokens = greatest(0, output_tokens - greatest(0, p_estimated_output)) + greatest(0, p_output_tokens),
      updated_at = now()
  where user_id = p_user_id and period_start = p_period_start;

  insert into public.pulse_ai_usage_events(user_id, period_start, request_kind, model, input_tokens, output_tokens)
  values (p_user_id, p_period_start, p_kind, p_model, greatest(0,p_input_tokens), greatest(0,p_output_tokens));
end;
$function$;

revoke all on function public.pulse_ai_reserve_request(uuid,date,text,integer,integer) from public, anon, authenticated;
revoke all on function public.pulse_ai_release_request(uuid,date,text,integer,integer) from public, anon, authenticated;
revoke all on function public.pulse_ai_record_usage(uuid,date,text,text,integer,integer,integer,integer) from public, anon, authenticated;
grant execute on function public.pulse_ai_reserve_request(uuid,date,text,integer,integer) to service_role;
grant execute on function public.pulse_ai_release_request(uuid,date,text,integer,integer) to service_role;
grant execute on function public.pulse_ai_record_usage(uuid,date,text,text,integer,integer,integer,integer) to service_role;
