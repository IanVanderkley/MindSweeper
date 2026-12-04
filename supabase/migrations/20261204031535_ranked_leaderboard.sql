-- Read-only snapshot: only completed placements count toward global position.
-- A guest can see Omniscient players; personal position uses the caller's JWT.
create function ranked_private.leaderboard() returns jsonb
language sql stable security definer set search_path = ''
as $$
  with ordered as (
    select r.user_id, p.username, r.rp, r.protected_floor,
      row_number() over (order by r.rp desc, lower(p.username), r.user_id) as position
    from ranked_private.rankings r
    join public.profiles p on p.id = r.user_id
    where r.placements = 10
  ), top_players as (
    select username, rp, position from ordered
    where rp >= 2100
    order by position
    limit 100
  )
  select jsonb_build_object(
    'players', coalesce((select jsonb_agg(to_jsonb(t) order by t.position) from top_players t), '[]'::jsonb),
    'personal', (select jsonb_build_object('position', position, 'rp', rp, 'protected_floor', protected_floor)
      from ordered where user_id = (select auth.uid()))
  );
$$;

revoke all on function ranked_private.leaderboard() from public, anon, authenticated;
grant usage on schema ranked_private to anon;
grant execute on function ranked_private.leaderboard() to anon, authenticated;

create function public.ranked_leaderboard() returns jsonb
language sql stable security invoker set search_path = ''
as $$ select ranked_private.leaderboard(); $$;
revoke all on function public.ranked_leaderboard() from public, anon, authenticated;
grant execute on function public.ranked_leaderboard() to anon, authenticated;
