-- Personal academy only. Seed the two approved accounts privately, not in the repository.
create schema if not exists academy_private;
revoke all on schema academy_private from public, anon, authenticated;
create table academy_private.allowed_emails (email text primary key check (email=lower(email)));
revoke all on academy_private.allowed_emails from public, anon, authenticated;
create function academy_private.is_allowed() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from academy_private.allowed_emails a where a.email=lower(coalesce(auth.jwt()->>'email','')))
$$;
revoke all on function academy_private.is_allowed() from public, anon, authenticated;
grant usage on schema academy_private to authenticated;
grant execute on function academy_private.is_allowed() to authenticated;
create function academy_private.restrict_signup() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from academy_private.allowed_emails a where a.email=lower(coalesce(new.email,''))) then
   raise exception 'This academy is invitation only';
 end if;
 return new;
end $$;
revoke all on function academy_private.restrict_signup() from public, anon, authenticated;
create trigger academy_restrict_signup before insert or update of email on auth.users for each row execute function academy_private.restrict_signup();
create table public.learning_profiles (user_id uuid primary key references auth.users(id) on delete cascade, language text not null default 'JA' check(language in ('JA','DE','FR','ES','AR')), daily_minutes int not null default 60 check(daily_minutes between 10 and 180), goal_days int not null default 90 check(goal_days in (90,180,365,730)), updated_at timestamptz not null default now());
create table public.learning_attempts (id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade, language text not null check(language in ('JA','DE','FR','ES','AR')), lesson_id text not null check(length(lesson_id)<=100), mode text not null check(mode in ('recognition','recall','listening','speaking','writing','review')), result text not null check(result in ('correct','incorrect','unassessed')), variant text not null check(length(variant)<=100), created_at timestamptz not null default now());
create index learning_attempts_owner_language_idx on public.learning_attempts(user_id,language,created_at desc);
create table public.learning_reviews (user_id uuid not null references auth.users(id) on delete cascade, language text not null check(language in ('JA','DE','FR','ES','AR')), lesson_id text not null check(length(lesson_id)<=100), repetitions int not null default 0 check(repetitions between 0 and 7), due_at timestamptz not null, updated_at timestamptz not null default now(), primary key(user_id,language,lesson_id));
create table public.learning_voice_sessions (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, created_at timestamptz not null default now(), reserved_minutes int not null check(reserved_minutes between 1 and 10));
create index learning_voice_owner_date_idx on public.learning_voice_sessions(user_id,created_at desc);
do $$ declare t text; begin foreach t in array array['learning_profiles','learning_attempts','learning_reviews','learning_voice_sessions'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon, authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 execute format('create policy own_select on public.%I for select to authenticated using ((select auth.uid())=user_id and (select academy_private.is_allowed()))',t);
 end loop; end $$;
grant insert, update on public.learning_profiles, public.learning_reviews to authenticated;
grant insert on public.learning_attempts to authenticated;
do $$ declare t text; begin foreach t in array array['learning_profiles','learning_reviews','learning_attempts'] loop
 execute format('create policy own_insert on public.%I for insert to authenticated with check ((select auth.uid())=user_id and (select academy_private.is_allowed()))',t);
 end loop; foreach t in array array['learning_profiles','learning_reviews'] loop
 execute format('create policy own_update on public.%I for update to authenticated using ((select auth.uid())=user_id and (select academy_private.is_allowed())) with check ((select auth.uid())=user_id and (select academy_private.is_allowed()))',t);
 end loop; end $$;
-- Atomic quota reservation, service role only. One 5-minute token per UTC day per learner.
create function public.reserve_learning_voice(p_user uuid) returns uuid language plpgsql security invoker set search_path='' as $$
declare sid uuid; begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 if not exists(select 1 from auth.users u join academy_private.allowed_emails a on a.email=lower(u.email) where u.id=p_user and u.email_confirmed_at is not null) then raise exception 'Account not allowed'; end if;
 if exists(select 1 from public.learning_voice_sessions where user_id=p_user and created_at >= date_trunc('day',now() at time zone 'UTC') at time zone 'UTC') then raise exception 'Daily voice allowance used'; end if;
 insert into public.learning_voice_sessions(user_id,reserved_minutes) values(p_user,5) returning id into sid; return sid;
end $$;
revoke all on function public.reserve_learning_voice(uuid) from public,anon,authenticated;
grant execute on function public.reserve_learning_voice(uuid) to service_role;
grant usage on schema academy_private to service_role;
grant select on academy_private.allowed_emails to service_role;
grant select,insert,delete on public.learning_voice_sessions to service_role;
