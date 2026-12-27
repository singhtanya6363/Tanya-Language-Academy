create or replace function public.reserve_learning_voice(p_user uuid) returns uuid language plpgsql security invoker set search_path='' as $$
declare sid uuid; begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 if not academy_private.is_voice_allowed(p_user) then raise exception 'Account not allowed'; end if;
 if (select count(*) from public.learning_voice_sessions where user_id=p_user and created_at >= date_trunc('day',now() at time zone 'UTC') at time zone 'UTC') >= 3 then raise exception 'Daily voice allowance used'; end if;
 insert into public.learning_voice_sessions(user_id,reserved_minutes) values(p_user,5) returning id into sid; return sid;
end $$;
revoke all on function public.reserve_learning_voice(uuid) from public,anon,authenticated;
grant execute on function public.reserve_learning_voice(uuid) to service_role;
