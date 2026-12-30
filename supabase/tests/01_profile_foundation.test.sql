-- LO-02.3 local-only pgTAP tests. Synthetic users and records roll back.
-- Run only on the FORM Life OS local development stack.
begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions, pg_catalog;
-- Test-only permissions on pgTAP schema; rolled back with fixtures.
grant usage on schema extensions to authenticated, anon;

select plan(38);

-- DDL and privilege checks.
select is(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  true, '1. Profiles has RLS enabled'
);
select is(
  (select relrowsecurity from pg_class where oid = 'public.fitness_profiles'::regclass),
  true, '2. Fitness profiles has RLS enabled'
);
select is(has_table_privilege('anon','public.profiles','SELECT'),false,'3. Anon cannot SELECT profiles');
select is(has_any_column_privilege('anon','public.fitness_profiles','INSERT'),false,'4. Anon cannot INSERT fitness profiles');
select is(has_table_privilege('authenticated','public.profiles','SELECT'),true,'5. Authenticated role can SELECT subject to RLS');
select is(has_table_privilege('authenticated','public.profiles','DELETE'),false,'6. Profile deletion is not granted');
select is(has_column_privilege('authenticated','public.profiles','user_id','UPDATE'),false,'7. Profile owner is immutable to clients');
select is(has_column_privilege('authenticated','public.profiles','version','UPDATE'),false,'8. Profile version cannot be set by clients');
select is(has_column_privilege('authenticated','public.profiles','version','INSERT'),false,'9. Profile version cannot be forged on insert');
select is(has_column_privilege('authenticated','public.fitness_profiles','user_id','UPDATE'),false,'10. Fitness profile owner is immutable');
select is(has_column_privilege('authenticated','public.fitness_profiles','version','UPDATE'),false,'11. Fitness profile version cannot be set by clients');

-- Synthetic auth users: no real emails or credentials, rolled back at end.
insert into auth.users (id, aud, role, email) values
  ('10000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'form-a@example.invalid'),
  ('10000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'form-b@example.invalid');

-- Simulate the API database role and JWT identity for fixture A.
set local role authenticated;
set local "request.jwt.claim.sub" = '10000000-0000-4000-8000-000000000001';
set local "request.jwt.claims" = '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}';

select lives_ok($$
  insert into public.profiles (user_id, display_name)
  values ('10000000-0000-4000-8000-000000000001', 'Fixture A')
$$, '12. Owner A can create own profile');
select lives_ok($$
  insert into public.fitness_profiles (user_id)
  values ('10000000-0000-4000-8000-000000000001')
$$, '13. Owner A can create own empty fitness profile');

select throws_ok($$
  insert into public.profiles (user_id, display_name)
  values ('10000000-0000-4000-8000-000000000002', 'Forged')
$$, '42501', null, '14. Owner A cannot insert a profile for B');
select throws_ok($$
  insert into public.fitness_profiles (user_id)
  values ('10000000-0000-4000-8000-000000000002')
$$, '42501', null, '15. Owner A cannot insert fitness profile for B');

select lives_ok($$
  update public.profiles set display_name = 'Fixture A updated'
  where user_id = '10000000-0000-4000-8000-000000000001'
$$, '16. Owner A can update own display name');
select is((select version from public.profiles where user_id = '10000000-0000-4000-8000-000000000001'),2::bigint,'17. Server increments profile version');
select lives_ok($$
  update public.fitness_profiles set protein = 0
  where user_id = '10000000-0000-4000-8000-000000000001'
$$, '18. Owner A can record a valid explicit zero');
select is((select protein from public.fitness_profiles where user_id = '10000000-0000-4000-8000-000000000001'),0::numeric,'19. Explicit zero stays zero');
select is((select calories from public.fitness_profiles where user_id = '10000000-0000-4000-8000-000000000001'),null::numeric,'20. Missing optional value remains NULL');
select throws_ok($$
  update public.fitness_profiles set age = 999
  where user_id = '10000000-0000-4000-8000-000000000001'
$$, '23514', null, '21. Fitness input constraint rejects out-of-range value');
select throws_ok($$
  update public.profiles set currency = 'USD'
  where user_id = '10000000-0000-4000-8000-000000000001'
$$, '23514', null, '22. Initial currency is PHP only');

-- Switch identity to fixture B. A and B share a database role, not ownership.
set local "request.jwt.claim.sub" = '10000000-0000-4000-8000-000000000002';
set local "request.jwt.claims" = '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}';

select lives_ok($$
  insert into public.profiles (user_id, display_name)
  values ('10000000-0000-4000-8000-000000000002', 'Fixture B')
$$, '23. Owner B can create own profile');
select lives_ok($$
  insert into public.fitness_profiles (user_id)
  values ('10000000-0000-4000-8000-000000000002')
$$, '24. Owner B can create own fitness profile');
select is((select count(*) from public.profiles),1::bigint,'25. Owner B sees exactly one profile');
select is((select count(*) from public.fitness_profiles),1::bigint,'26. Owner B sees exactly one fitness profile');
select is((select count(*) from public.profiles where user_id='10000000-0000-4000-8000-000000000001'),0::bigint,'27. Owner B cannot read A profile');
select is((select count(*) from public.fitness_profiles where user_id='10000000-0000-4000-8000-000000000001'),0::bigint,'28. Owner B cannot read A fitness profile');

-- UPDATE of an invisible row commonly succeeds with zero affected rows under RLS.
-- Privileged verification below proves the attempted changes had no effect.
select lives_ok($$
  update public.profiles set display_name = 'Unauthorized edit'
  where user_id='10000000-0000-4000-8000-000000000001'
$$, '29. Cross-owner profile update is filtered, rather than modifying hidden row');
select lives_ok($$
  update public.fitness_profiles set protein = 99
  where user_id='10000000-0000-4000-8000-000000000001'
$$, '30. Cross-owner fitness update is filtered');
select throws_ok($$
  delete from public.profiles where user_id='10000000-0000-4000-8000-000000000002'
$$, '42501', null, '31. Even owner B cannot directly delete a profile');

-- An authenticated database role without a valid sub claim sees no rows.
set local "request.jwt.claim.sub" = '';
set local "request.jwt.claims" = '{}';
select is((select count(*) from public.profiles),0::bigint,'32. No identity claim means no profile rows');
select is((select count(*) from public.fitness_profiles),0::bigint,'33. No identity claim means no fitness rows');

-- Signed-out database role must be denied table access.
reset role;
set local role anon;
select throws_ok($$select count(*) from public.profiles$$,'42501',null,'34. Anon SELECT profiles denied');
select throws_ok($$select count(*) from public.fitness_profiles$$,'42501',null,'35. Anon SELECT fitness profiles denied');
select throws_ok($$insert into public.profiles(user_id) values ('10000000-0000-4000-8000-000000000001')$$,'42501',null,'36. Anon INSERT profiles denied');

-- Verify attempted cross-owner edits did not change A's saved data.
reset role;
select is((select display_name from public.profiles where user_id='10000000-0000-4000-8000-000000000001'),'Fixture A updated'::text,'37. Owner A display name unchanged');
select is((select protein from public.fitness_profiles where user_id='10000000-0000-4000-8000-000000000001'),0::numeric,'38. Owner A fitness value unchanged');

select * from finish();
rollback;
