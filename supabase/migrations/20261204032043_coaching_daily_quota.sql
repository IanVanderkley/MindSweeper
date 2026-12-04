create table public.coaching_usage (
  player_id uuid not null references public.profiles(id) on delete cascade,
  usage_day date not null,
  request_count integer not null check (request_count between 1 and 10),
  primary key (player_id, usage_day)
);

alter table public.coaching_usage enable row level security;
revoke all on table public.coaching_usage from public, anon, authenticated;
grant select, insert, update on table public.coaching_usage to service_role;

grant usage on schema ranked_private to service_role;
grant select (user_id, finished_at) on ranked_private.matches to service_role;

-- Only the Edge Function's server-side client may reserve a request.
create function public.coaching_claim_request(p_player_id uuid)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  today_utc date := (now() at time zone 'UTC')::date;
  used integer;
begin
  if exists (
    select 1 from ranked_private.matches
    where user_id = p_player_id and finished_at is null
  ) then
    return -1;
  end if;

  insert into public.coaching_usage as usage (player_id, usage_day, request_count)
    values (p_player_id, today_utc, 1)
    on conflict (player_id, usage_day) do update
      set request_count = usage.request_count + 1
      where usage.request_count < 10
    returning request_count into used;

  return coalesce(10 - used, -2);
end;
$$;

revoke all on function public.coaching_claim_request(uuid) from public, anon, authenticated;
grant execute on function public.coaching_claim_request(uuid) to service_role;
