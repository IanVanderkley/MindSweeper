-- Reject an existing open match instead of returning its ID to a second board.
-- Keep the public RPC's UUID return type and existing permissions.
create or replace function ranked_private.start_match() returns uuid
language plpgsql security definer set search_path = ''
as $$
declare player uuid := ranked_private.ensure_player();
declare match_id uuid;
begin
  perform 1 from ranked_private.rankings where user_id = player for update;
  if exists (select 1 from ranked_private.matches where user_id = player and finished_at is null) then
    raise exception 'An unfinished Ranked match already exists' using errcode = '55000';
  end if;
  insert into ranked_private.matches(user_id) values (player) returning id into match_id;
  return match_id;
end;
$$;

revoke all on function ranked_private.start_match() from public, anon, authenticated;
grant execute on function ranked_private.start_match() to authenticated;
