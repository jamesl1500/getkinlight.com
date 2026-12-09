-- Billing, plan limits, AI usage, and email leads.
--
-- Plan limits live here as well as in apps/web/src/lib/plans.ts because web and
-- mobile clients write to these tables directly. Keep the two in step.

-- ---------------------------------------------------------------------------
-- Subscriptions. Written only by the Stripe webhook (service role).
-- ---------------------------------------------------------------------------

create table public.billing_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text not null unique,
  stripe_subscription_id text unique,
  status text not null default 'none',
  billing_interval text check (billing_interval in ('month', 'year')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  trial_used boolean not null default false,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.billing_subscriptions enable row level security;
revoke all on table public.billing_subscriptions from anon, authenticated;
grant select on table public.billing_subscriptions to authenticated;
grant select, insert, update, delete on table public.billing_subscriptions to service_role;

create policy "billing_subscriptions_select_own"
on public.billing_subscriptions
for select
to authenticated
using (user_id = (select auth.uid()));

create or replace function private.user_has_plus(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.billing_subscriptions subscription
    where subscription.user_id = target_user_id
      -- past_due keeps access while Stripe retries the card.
      and subscription.status in ('trialing', 'active', 'past_due')
  );
$$;

create or replace function private.household_has_plus(target_household_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members member
    where member.household_id = target_household_id
      and member.role = 'owner'
      and private.user_has_plus(member.user_id)
  );
$$;

revoke all on function private.user_has_plus(uuid) from public, anon, authenticated;
revoke all on function private.household_has_plus(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Limits apply to new rows only, so existing households are never broken by a
-- downgrade or by this migration.
-- ---------------------------------------------------------------------------

create or replace function private.enforce_household_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  allowed integer := case when private.user_has_plus(new.created_by) then 3 else 1 end;
begin
  if (
    select count(*)
    from public.household_members member
    where member.user_id = new.created_by and member.role = 'owner'
  ) >= allowed then
    raise exception 'Your plan includes % household(s). Upgrade to Family Plus to add more.', allowed
      using errcode = 'KL001';
  end if;
  return new;
end;
$$;

create or replace function private.enforce_member_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Re-accepting an invitation is a no-op, not a new member.
  if exists (
    select 1
    from public.household_members member
    where member.household_id = new.household_id and member.user_id = new.user_id
  ) then
    return new;
  end if;

  if not private.household_has_plus(new.household_id) and (
    select count(*)
    from public.household_members member
    where member.household_id = new.household_id
  ) >= 5 then
    raise exception 'The free plan includes up to 5 people. The household owner can upgrade to Family Plus.'
      using errcode = 'KL002';
  end if;
  return new;
end;
$$;

revoke all on function private.enforce_household_limit() from public, anon, authenticated;
revoke all on function private.enforce_member_limit() from public, anon, authenticated;

create trigger households_enforce_plan_limit
before insert on public.households
for each row execute function private.enforce_household_limit();

create trigger household_members_enforce_plan_limit
before insert on public.household_members
for each row execute function private.enforce_member_limit();

-- ---------------------------------------------------------------------------
-- Monthly AI allowance per household.
-- ---------------------------------------------------------------------------

create table public.ai_usage (
  household_id uuid not null references public.households(id) on delete cascade,
  period date not null,
  used integer not null default 0 check (used >= 0),
  primary key (household_id, period)
);

alter table public.ai_usage enable row level security;
revoke all on table public.ai_usage from anon, authenticated;
grant select, insert, update, delete on table public.ai_usage to service_role;

create or replace function public.consume_ai_request(target_household_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_period date := date_trunc('month', timezone('utc', now()))::date;
  has_plus boolean;
  monthly_limit integer;
  new_used integer;
begin
  if not private.is_household_member(target_household_id) then
    raise exception 'permission denied for this household' using errcode = '42501';
  end if;

  has_plus := private.household_has_plus(target_household_id);
  monthly_limit := case when has_plus then 500 else 10 end;

  insert into public.ai_usage as usage (household_id, period, used)
  values (target_household_id, current_period, 1)
  on conflict (household_id, period) do update
    set used = usage.used + 1
    where usage.used < monthly_limit
  returning usage.used into new_used;

  return jsonb_build_object(
    'allowed', new_used is not null,
    'used', coalesce(new_used, monthly_limit),
    'limit', monthly_limit,
    'plan', case when has_plus then 'plus' else 'free' end
  );
end;
$$;

-- Gives a request back when the AI call fails. Service role only, otherwise
-- anyone could reset their own allowance.
create or replace function public.refund_ai_request(target_household_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.ai_usage
  set used = greatest(used - 1, 0)
  where household_id = target_household_id
    and period = date_trunc('month', timezone('utc', now()))::date;
$$;

create or replace function public.get_household_plan(target_household_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  has_plus boolean;
begin
  if not private.is_household_member(target_household_id) then
    raise exception 'permission denied for this household' using errcode = '42501';
  end if;

  has_plus := private.household_has_plus(target_household_id);

  return jsonb_build_object(
    'plan', case when has_plus then 'plus' else 'free' end,
    'aiUsed', coalesce((
      select usage.used
      from public.ai_usage usage
      where usage.household_id = target_household_id
        and usage.period = date_trunc('month', timezone('utc', now()))::date
    ), 0),
    'aiLimit', case when has_plus then 500 else 10 end
  );
end;
$$;

revoke all on function public.consume_ai_request(uuid) from public, anon;
revoke all on function public.get_household_plan(uuid) from public, anon;
revoke all on function public.refund_ai_request(uuid) from public, anon, authenticated;
grant execute on function public.consume_ai_request(uuid) to authenticated;
grant execute on function public.get_household_plan(uuid) to authenticated;
grant execute on function public.refund_ai_request(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- Email leads. No client access at all: the web server writes with the service
-- role after validating and rate limiting.
-- ---------------------------------------------------------------------------

create table public.marketing_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and char_length(email) <= 254),
  source text not null check (char_length(source) <= 80),
  utm jsonb not null default '{}'::jsonb,
  token uuid not null unique default gen_random_uuid(),
  wants_tips boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  scheduled_email_ids text[] not null default '{}'
);

alter table public.marketing_leads enable row level security;
revoke all on table public.marketing_leads from anon, authenticated;
grant select, insert, update, delete on table public.marketing_leads to service_role;

-- ---------------------------------------------------------------------------
-- Security fix: the profile update policy allowed users to set is_admin on
-- their own row.
-- ---------------------------------------------------------------------------

create or replace function private.protect_profile_admin_flag()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.is_admin := case when tg_op = 'UPDATE' then old.is_admin else false end;
  end if;
  return new;
end;
$$;

grant execute on function private.protect_profile_admin_flag() to authenticated, anon, service_role;

create trigger profiles_protect_admin_flag
before insert or update on public.profiles
for each row execute function private.protect_profile_admin_flag();
