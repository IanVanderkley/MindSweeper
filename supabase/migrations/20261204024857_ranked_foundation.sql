create schema ranked_private;
revoke all on schema ranked_private from public, anon, authenticated;
grant usage on schema ranked_private to authenticated;

create table ranked_private.rankings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  rp integer not null default 1000,
  placements integer not null default 0 check (placements between 0 and 10),
  protected_floor integer check (protected_floor in (300,600,900,1200,1500,1800))
);
create table ranked_private.matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references ranked_private.rankings(user_id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  outcome text check (outcome in ('won','lost','forfeit')),
  rp_before integer,
  rp_after integer,
  placements_after integer,
  protected_floor_after integer
);
create unique index ranked_one_open_match on ranked_private.matches(user_id) where finished_at is null;
alter table ranked_private.rankings enable row level security;
alter table ranked_private.matches enable row level security;
revoke all on all tables in schema ranked_private from public, anon, authenticated;

-- Use the authenticated identity, not a caller-supplied player ID.
create function ranked_private.ensure_player() returns uuid
language plpgsql security definer set search_path = ''
as $$
declare player uuid := auth.uid();
begin
  if player is null or not exists (select 1 from public.profiles where id = player) then
    raise exception 'A completed player profile is required' using errcode = '42501';
  end if;
  insert into ranked_private.rankings(user_id) values (player) on conflict (user_id) do nothing;
  return player;
end;
$$;

create function ranked_private.summary() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare player uuid := ranked_private.ensure_player();
declare r ranked_private.rankings%rowtype;
begin
  select * into strict r from ranked_private.rankings where user_id = player;
  return jsonb_build_object('placements', r.placements,
    'rp', case when r.placements = 10 then r.rp end,
    'protected_floor', case when r.placements = 10 then r.protected_floor end,
    'active_match_id', (select id from ranked_private.matches where user_id = player and finished_at is null));
end;
$$;

create function ranked_private.start_match() returns uuid
language plpgsql security definer set search_path = ''
as $$
declare player uuid := ranked_private.ensure_player();
declare match_id uuid;
begin
  perform 1 from ranked_private.rankings where user_id = player for update;
  select id into match_id from ranked_private.matches where user_id = player and finished_at is null;
  if match_id is null then
    insert into ranked_private.matches(user_id) values (player) returning id into match_id;
  end if;
  return match_id;
end;
$$;

create function ranked_private.settle_match(p_match_id uuid, p_outcome text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare player uuid := ranked_private.ensure_player();
declare r ranked_private.rankings%rowtype;
declare m ranked_private.matches%rowtype;
declare next_rp integer;
declare next_floor integer;
declare next_placements integer;
declare major_floor integer;
begin
  if p_outcome is null or p_outcome not in ('won','lost','forfeit') then
    raise exception 'Invalid match outcome' using errcode = '22023';
  end if;
  select * into strict r from ranked_private.rankings where user_id = player for update;
  select * into m from ranked_private.matches where id = p_match_id and user_id = player for update;
  if not found then raise exception 'Match not found' using errcode = '42501'; end if;
  if m.finished_at is null then
    next_rp := r.rp + (case when r.placements < 10 then 40 else 20 end) *
      (case when p_outcome = 'won' then 1 else -1 end);
    next_placements := least(10, r.placements + 1);
    next_floor := null;
    if r.placements = 10 then
      if r.protected_floor is not null then
        -- One crossing loss is protected; another loss demotes.
        if p_outcome = 'won' and next_rp < r.protected_floor then next_floor := r.protected_floor; end if;
      elsif p_outcome <> 'won' and r.rp >= 300 and r.rp < 2100 then
        major_floor := (r.rp / 300) * 300;
        if next_rp < major_floor then next_floor := major_floor; end if;
      end if;
    end if;
    update ranked_private.rankings set rp = next_rp, placements = next_placements,
      protected_floor = next_floor where user_id = player;
    update ranked_private.matches set finished_at = now(), outcome = p_outcome,
      rp_before = r.rp, rp_after = next_rp, placements_after = next_placements,
      protected_floor_after = next_floor where id = m.id returning * into m;
  end if;
  -- Retries return the original receipt, including its original outcome.
  return jsonb_build_object('match_id', m.id, 'outcome', m.outcome,
    'placements', m.placements_after,
    'rp', case when m.placements_after = 10 then m.rp_after end,
    'delta', case when m.placements_after = 10 then m.rp_after - m.rp_before end,
    'protected_floor', case when m.placements_after = 10 then m.protected_floor_after end);
end;
$$;

-- Exposed RPCs are invokers; privileged operations stay in an unexposed schema.
revoke all on all functions in schema ranked_private from public, anon, authenticated;
grant execute on function ranked_private.summary(), ranked_private.start_match(),
  ranked_private.settle_match(uuid,text) to authenticated;
create function public.ranked_summary() returns jsonb
language sql security invoker set search_path = ''
as $$ select ranked_private.summary(); $$;
create function public.ranked_start() returns uuid
language sql security invoker set search_path = ''
as $$ select ranked_private.start_match(); $$;
create function public.ranked_settle(p_match_id uuid, p_outcome text) returns jsonb
language sql security invoker set search_path = ''
as $$ select ranked_private.settle_match(p_match_id,p_outcome); $$;
revoke all on function public.ranked_summary(), public.ranked_start(),
  public.ranked_settle(uuid,text) from public, anon, authenticated;
grant execute on function public.ranked_summary(), public.ranked_start(),
  public.ranked_settle(uuid,text) to authenticated;
