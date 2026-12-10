-- Persistent, per-user rate limiting for the API-Football proxy.
-- The Edge Function forwards the caller JWT; auth.uid() identifies that caller.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.matchday_api_rate_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  minute_window_started_at timestamptz not null,
  minute_request_count integer not null default 0,
  day_window_started_at timestamptz not null,
  day_request_count integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint matchday_api_rate_limits_minute_count_nonnegative check (minute_request_count >= 0),
  constraint matchday_api_rate_limits_day_count_nonnegative check (day_request_count >= 0)
);

alter table private.matchday_api_rate_limits enable row level security;
revoke all on table private.matchday_api_rate_limits from public, anon, authenticated;

create or replace function public.matchday_consume_api_rate_limit(p_cost integer default 1)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_now timestamptz := clock_timestamp();
  v_row private.matchday_api_rate_limits%rowtype;
  v_retry_after integer;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;
  if p_cost is null or p_cost < 1 or p_cost > 3 then
    raise exception using errcode = '22023', message = 'Invalid request cost';
  end if;

  insert into private.matchday_api_rate_limits as current_limit (
    user_id,
    minute_window_started_at,
    minute_request_count,
    day_window_started_at,
    day_request_count,
    updated_at
  )
  values (v_user_id, v_now, p_cost, v_now, p_cost, v_now)
  on conflict (user_id) do update set
    minute_window_started_at = case
      when current_limit.minute_window_started_at <= v_now - interval '1 minute' then v_now
      else current_limit.minute_window_started_at
    end,
    minute_request_count = case
      when current_limit.minute_window_started_at <= v_now - interval '1 minute' then p_cost
      else least(current_limit.minute_request_count + p_cost, 16)
    end,
    day_window_started_at = case
      when current_limit.day_window_started_at <= v_now - interval '24 hours' then v_now
      else current_limit.day_window_started_at
    end,
    day_request_count = case
      when current_limit.day_window_started_at <= v_now - interval '24 hours' then p_cost
      else least(current_limit.day_request_count + p_cost, 101)
    end,
    updated_at = v_now
  returning * into v_row;

  if v_row.minute_request_count > 15 then
    v_retry_after := greatest(1, ceil(extract(epoch from (v_row.minute_window_started_at + interval '1 minute' - v_now)))::integer);
    return jsonb_build_object('allowed', false, 'limit', 'minute', 'retry_after_seconds', v_retry_after);
  end if;

  if v_row.day_request_count > 100 then
    v_retry_after := greatest(1, ceil(extract(epoch from (v_row.day_window_started_at + interval '24 hours' - v_now)))::integer);
    return jsonb_build_object('allowed', false, 'limit', 'day', 'retry_after_seconds', v_retry_after);
  end if;

  return jsonb_build_object(
    'allowed', true,
    'remaining_minute', 15 - v_row.minute_request_count,
    'remaining_day', 100 - v_row.day_request_count
  );
end;
$function$;

revoke all on function public.matchday_consume_api_rate_limit(integer) from public, anon;
grant execute on function public.matchday_consume_api_rate_limit(integer) to authenticated;
