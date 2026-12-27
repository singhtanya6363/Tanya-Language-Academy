create function academy_private.is_voice_allowed(p_user uuid) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from auth.users u join academy_private.allowed_emails a on a.email=lower(u.email) where u.id=p_user and u.email_confirmed_at is not null) $$;
revoke all on function academy_private.is_voice_allowed(uuid) from public,anon,authenticated;
grant execute on function academy_private.is_voice_allowed(uuid) to service_role;
create or replace function public.reserve_learning_voice(p_user uuid) returns uuid language plpgsql security invoker set search_path='' as $$
declare sid uuid; begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 if not academy_private.is_voice_allowed(p_user) then raise exception 'Account not allowed'; end if;
 if exists(select 1 from public.learning_voice_sessions where user_id=p_user and created_at >= date_trunc('day',now() at time zone 'UTC') at time zone 'UTC') then raise exception 'Daily voice allowance used'; end if;
 insert into public.learning_voice_sessions(user_id,reserved_minutes) values(p_user,5) returning id into sid; return sid;
end $$;
