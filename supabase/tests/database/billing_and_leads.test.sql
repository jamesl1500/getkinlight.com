begin;

set local role postgres;
create extension if not exists pgtap with schema extensions;
select set_config(
  'search_path',
  format('public,%I', namespace.nspname),
  true
)
from pg_extension extension
join pg_namespace namespace on namespace.oid = extension.extnamespace
where extension.extname = 'pgtap';

select plan(13);

insert into auth.users (id, email)
select ('a0000000-0000-4000-8000-00000000000' || n)::uuid, 'plan' || n || '@kinlight.test'
from generate_series(1, 7) as n;

insert into public.households (id, name, created_by)
values ('a1000000-0000-4000-8000-000000000001', 'Free home', 'a0000000-0000-4000-8000-000000000001');

select throws_ok(
  $$ insert into public.households (name, created_by)
     values ('Second', 'a0000000-0000-4000-8000-000000000001') $$,
  'KL001', null, 'free plan allows one household'
);

select lives_ok(
  $$ insert into public.household_members (household_id, user_id, role)
     select 'a1000000-0000-4000-8000-000000000001',
            ('a0000000-0000-4000-8000-00000000000' || n)::uuid, 'member'
     from generate_series(2, 5) as n $$,
  'free plan allows five people'
);

select throws_ok(
  $$ insert into public.household_members (household_id, user_id, role)
     values ('a1000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000006', 'member') $$,
  'KL002', null, 'free plan rejects a sixth person'
);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

select is(
  (select count(*)::int from generate_series(1, 10)
   where (public.consume_ai_request('a1000000-0000-4000-8000-000000000001') ->> 'allowed')::boolean),
  10, 'ten free AI requests are allowed'
);

select is(
  public.consume_ai_request('a1000000-0000-4000-8000-000000000001') ->> 'allowed',
  'false', 'the eleventh is refused'
);

select throws_ok(
  $$ select public.refund_ai_request('a1000000-0000-4000-8000-000000000001') $$,
  '42501', null, 'members cannot refund their own allowance'
);

select throws_ok(
  $$ select * from public.marketing_leads $$,
  '42501', null, 'members cannot read leads'
);

select throws_ok(
  $$ insert into public.billing_subscriptions (user_id, stripe_customer_id, status)
     values ('a0000000-0000-4000-8000-000000000001', 'cus_fake', 'active') $$,
  '42501', null, 'members cannot grant themselves a subscription'
);

update public.profiles set is_admin = true where user_id = 'a0000000-0000-4000-8000-000000000001';

select is(
  (select coalesce(bool_or(is_admin), false) from public.profiles
   where user_id = 'a0000000-0000-4000-8000-000000000001'),
  false, 'members cannot make themselves an admin'
);

select set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000007","role":"authenticated"}', true);

select throws_ok(
  $$ select public.consume_ai_request('a1000000-0000-4000-8000-000000000001') $$,
  '42501', null, 'outsiders cannot use a household allowance'
);

set local role postgres;
insert into public.billing_subscriptions (user_id, stripe_customer_id, status)
values ('a0000000-0000-4000-8000-000000000001', 'cus_test', 'trialing');

select lives_ok(
  $$ insert into public.household_members (household_id, user_id, role)
     values ('a1000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000006', 'member') $$,
  'Family Plus removes the member limit'
);

select lives_ok(
  $$ insert into public.households (name, created_by)
     values ('Second', 'a0000000-0000-4000-8000-000000000001') $$,
  'Family Plus allows more households'
);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

select is(
  public.consume_ai_request('a1000000-0000-4000-8000-000000000001') ->> 'limit',
  '500', 'Family Plus raises the AI allowance'
);

select * from finish();
rollback;
