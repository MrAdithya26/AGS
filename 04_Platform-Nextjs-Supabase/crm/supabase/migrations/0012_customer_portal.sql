-- AGS Business OS P2 · 0012 customer portal, public tracking, customer documents, family (16 Dec 2026)
-- Customers sign in (Google / email code) and see only their own requests. They never read staff tables directly:
-- every portal screen goes through the portal_* functions below, which check the signed-in customer first.
-- New logins no longer become staff (audit finding S5): only the first login (owner) and emails the owner invited do.
set local search_path = crm, public, extensions;

grant usage on schema crm to anon;   -- only for track_request(); see "grants" at the end

-- ---------------------------------------------------------------- who is acting (staff id or null)
-- Columns such as jobs.created_by and job_events.actor point at staff. Customers act through the portal, so they stay null.
create or replace function crm.staff_uid() returns uuid language sql stable security definer set search_path = crm, public as
  $$ select id from staff where id = auth.uid() $$;

create or replace function crm.touch_row() returns trigger language plpgsql set search_path = crm, public as $$
begin new.updated_at := now(); new.updated_by := crm.staff_uid(); return new; end $$;

create or replace function crm.job_before_insert() returns trigger language plpgsql security definer set search_path = crm, public as $$
declare sc text; d date; n int;
begin
  -- Only the owner or a manager may give an explicit number, creation time or money totals (imports).
  if not is_admin() then
    new.created_at := now(); new.number := null;
  end if;
  new.paid := 0; new.refunded := 0;                       -- always worked out from payments
  if new.number is null or new.number = '' then
    select short_code into sc from departments where id = new.department_id;
    sc := coalesce(sc, 'OTH'); d := (new.created_at at time zone 'Asia/Kolkata')::date;
    loop
      insert into request_counters (dept_code, day, last) values (sc, d, 1)
        on conflict (dept_code, day) do update set last = request_counters.last + 1 returning last into n;
      new.number := 'AGS-' || sc || '-' || to_char(d, 'DDMMYY') || '-' || lpad(n::text, 4, '0');
      exit when not exists (select 1 from jobs where number = new.number);
    end loop;
  end if;
  if new.step_key is null or new.step_key = '' then
    select key into new.step_key from workflow_steps where department_id = new.department_id order by sort limit 1;
  end if;
  new.created_by := case when is_admin() then coalesce(new.created_by, staff_uid()) else staff_uid() end;
  return new;
end $$;

create or replace function crm.job_after_change() returns trigger language plpgsql security definer set search_path = crm, public as $$
declare me uuid := crm.staff_uid();
begin
  if tg_op = 'INSERT' then
    insert into job_events (job_id, kind, to_step, actor) values (new.id, 'created', new.step_key, me);
  else
    if new.step_key is distinct from old.step_key then
      insert into job_events (job_id, kind, from_step, to_step, actor) values (new.id, 'step', old.step_key, new.step_key, me);
    end if;
    if new.assigned_to is distinct from old.assigned_to then
      insert into job_events (job_id, kind, data, actor) values (new.id, 'assigned', jsonb_build_object('from', old.assigned_to, 'to', new.assigned_to), me);
    end if;
    if (new.govt_fee, new.service_charge, new.discount) is distinct from (old.govt_fee, old.service_charge, old.discount) then
      insert into job_events (job_id, kind, data, actor) values (new.id, 'price', jsonb_strip_nulls(jsonb_build_object(
        'govt_fee', case when new.govt_fee <> old.govt_fee then jsonb_build_array(old.govt_fee, new.govt_fee) end,
        'service_charge', case when new.service_charge <> old.service_charge then jsonb_build_array(old.service_charge, new.service_charge) end,
        'discount', case when new.discount <> old.discount then jsonb_build_array(old.discount, new.discount) end)), me);
    end if;
  end if;
  return new;
end $$;

-- ---------------------------------------------------------------- staff invitations and customer accounts
create table if not exists staff_invites (
  email text primary key check (email = lower(email)),
  role staff_role not null, name text,
  invited_by uuid references staff(id), created_at timestamptz not null default now(), used_at timestamptz);
alter table staff_invites enable row level security;
create policy staff_invites_owner on staff_invites for all to authenticated using (my_role() = 'owner') with check (my_role() = 'owner');

create table if not exists customer_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  customer_id uuid unique references customers(id) on delete set null,
  email text not null default '',
  created_at timestamptz not null default now(), linked_at timestamptz);
alter table customer_accounts enable row level security;
create policy customer_accounts_staff_read on customer_accounts for select to authenticated using (is_staff());
create policy customer_accounts_admin on customer_accounts for update to authenticated using (is_admin()) with check (is_admin());

-- New login: the very first one becomes the owner; invited emails become staff; everyone else is a customer.
create or replace function crm.handle_new_user() returns trigger language plpgsql security definer set search_path = crm, public as $$
declare inv staff_invites; e text := lower(coalesce(new.email, ''));
        nm text := coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, ''), '@', 1));
begin
  if not exists (select 1 from staff) then
    insert into staff (id, name, email, role, active) values (new.id, nm, new.email, 'owner', true);
    return new;
  end if;
  select * into inv from staff_invites where email = e and used_at is null;
  if found then
    insert into staff (id, name, email, role, active) values (new.id, coalesce(inv.name, nm), new.email, inv.role, true);
    update staff_invites set used_at = now() where email = e;
  else
    insert into customer_accounts (user_id, email) values (new.id, e) on conflict (user_id) do nothing;
  end if;
  return new;
end $$;
revoke execute on function crm.handle_new_user() from public, anon, authenticated;

-- Owner adds a staff member by email. If that person already signed in (as a customer), they become staff now;
-- otherwise they become staff the first time they sign in.
create or replace function crm.invite_staff(p_email text, p_role staff_role, p_name text default null) returns text
language plpgsql security definer set search_path = crm, public as $$
declare e text := lower(trim(coalesce(p_email, ''))); uid uuid; nm text := nullif(trim(coalesce(p_name, '')), '');
begin
  if my_role() is distinct from 'owner' then raise exception 'Only the owner can add staff' using errcode = 'P0001'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Enter a valid email address' using errcode = 'P0001'; end if;
  select id into uid from auth.users where lower(email) = e;
  if uid is not null then
    if exists (select 1 from staff where id = uid) then raise exception 'This person is already on the staff list' using errcode = 'P0001'; end if;
    insert into staff (id, name, email, role, active) values (uid, coalesce(nm, split_part(e, '@', 1)), e, p_role, true);
    delete from customer_accounts where user_id = uid;
    insert into audit_log (actor, action, entity, entity_id, data) values (auth.uid(), 'staff_added', 'staff', uid::text, jsonb_build_object('email', e, 'role', p_role));
    return 'added';
  end if;
  insert into staff_invites (email, role, name, invited_by) values (e, p_role, nm, staff_uid())
    on conflict (email) do update set role = excluded.role, name = excluded.name, invited_by = excluded.invited_by, created_at = now(), used_at = null;
  insert into audit_log (actor, action, entity, entity_id, data) values (auth.uid(), 'staff_invited', 'staff', e, jsonb_build_object('role', p_role));
  return 'invited';
end $$;

create or replace function crm.my_customer_id() returns uuid language sql stable security definer set search_path = crm, public as
  $$ select customer_id from customer_accounts where user_id = auth.uid() $$;

-- ---------------------------------------------------------------- new columns
alter table customers add column if not exists relation text;                      -- family member: mother, father, son …
alter table job_events add column if not exists public boolean not null default false;   -- note the customer may see
alter table customer_files add column if not exists job_id uuid references jobs(id) on delete set null,
  add column if not exists source text not null default 'staff' check (source in ('staff', 'portal')),
  add column if not exists consent_at timestamptz;
create index if not exists customer_files_job_idx on customer_files (job_id);
create index if not exists customer_files_delete_idx on customer_files (delete_after) where delete_after is not null;
alter table job_documents drop constraint if exists job_documents_file_id_fkey,
  add constraint job_documents_file_id_fkey foreign key (file_id) references customer_files(id) on delete set null;

-- ---------------------------------------------------------------- public tracking (no login): number + last 4 digits of mobile
create table if not exists track_attempts (id bigserial primary key, number text not null, ok boolean not null, at timestamptz not null default now());
create index if not exists track_attempts_number_at on track_attempts (number, at);
alter table track_attempts enable row level security;
create policy track_attempts_admin on track_attempts for select to authenticated using (is_admin());

-- Steps of a request, in order, with done / current flags and Telugu + English labels.
create or replace function crm.request_steps(p_dept uuid, p_step text) returns jsonb language sql stable security definer set search_path = crm, public as $$
  with cur as (select sort, outcome from workflow_steps where department_id = p_dept and key = p_step)
  select coalesce(jsonb_agg(jsonb_build_object('key', w.key, 'label', w.label, 'label_te', coalesce(w.label_te, w.label),
           'state', case when w.key = p_step then 'current' when w.sort < (select sort from cur) then 'done' else 'todo' end) order by w.sort), '[]')
  from workflow_steps w
  where w.department_id = p_dept and (w.outcome = 'open' or w.key = p_step or (w.outcome = 'success' and coalesce((select outcome from cur), 'open') in ('open', 'success')))
$$;

create or replace function crm.track_request(p_number text, p_mobile_last4 text) returns jsonb
language plpgsql security definer set search_path = crm, public as $$
declare n text := upper(trim(coalesce(p_number, ''))); r record; fails int;
begin
  delete from track_attempts where at < now() - interval '1 day';
  select count(*) into fails from track_attempts where number = n and not ok and at > now() - interval '15 minutes';
  if fails >= 5 then raise exception 'Too many tries. Please wait 15 minutes.' using errcode = 'P0001'; end if;
  select j.*, d.name as dept, d.name_te as dept_te, s.name as service, s.name_te as service_te, c.name as cname, c.mobile,
         w.label as step_label, coalesce(w.label_te, w.label) as step_label_te, coalesce(w.outcome, 'open') as outcome
    into r
    from jobs j join departments d on d.id = j.department_id left join services s on s.id = j.service_id
    left join customers c on c.id = j.customer_id
    left join workflow_steps w on w.department_id = j.department_id and w.key = j.step_key
   where j.number = n;
  if not found or coalesce(p_mobile_last4, '') !~ '^[0-9]{4}$'
     or right(regexp_replace(coalesce(r.mobile, ''), '\D', '', 'g'), 4) is distinct from p_mobile_last4 then
    insert into track_attempts (number, ok) values (n, false);
    return null;                       -- same answer whether the number exists or not
  end if;
  insert into track_attempts (number, ok) values (n, true);
  return jsonb_build_object(
    'number', r.number, 'dept', r.dept, 'dept_te', coalesce(r.dept_te, r.dept), 'service', r.service, 'service_te', coalesce(r.service_te, r.service),
    'name', left(coalesce(r.cname, ''), 1) || '***',
    'step_label', r.step_label, 'step_label_te', r.step_label_te, 'outcome', r.outcome,
    'steps', request_steps(r.department_id, r.step_key),
    'created_at', r.created_at, 'updated_at', r.updated_at, 'expected_date', r.expected_date, 'service_date', r.service_date,
    'docs_pending', (select coalesce(jsonb_agg(name order by name), '[]') from job_documents where job_id = r.id and not coalesce(received, false)));
end $$;

-- ---------------------------------------------------------------- portal: profile
create or replace function crm.portal_customer_json(p_id uuid) returns jsonb language sql stable security definer set search_path = crm, public as $$
  select jsonb_build_object('id', id, 'code', code, 'name', name, 'name_te', name_te, 'mobile', mobile, 'email', email,
    'gender', gender, 'dob', dob, 'address', address, 'city', city, 'district', district, 'pincode', pincode,
    'preferred_lang', preferred_lang, 'consent_whatsapp', consent_whatsapp, 'consent_sms', consent_sms, 'consent_calls', consent_calls,
    'consent_at', consent_at)
  from customers where id = p_id
$$;

create or replace function crm.portal_me() returns jsonb language plpgsql stable security definer set search_path = crm, public as $$
declare a customer_accounts;
begin
  select * into a from customer_accounts where user_id = auth.uid();
  if not found then return null; end if;            -- staff, or not signed in
  return jsonb_build_object('email', a.email, 'customer', portal_customer_json(a.customer_id));
end $$;

-- First save links the login to a customer record: an existing record only when BOTH the verified email and the
-- mobile number match (staff typed them at the counter), otherwise a new record. Name and mobile of a linked
-- record are changed by staff only.
create or replace function crm.portal_save_profile(p jsonb) returns jsonb language plpgsql security definer set search_path = crm, public as $$
declare a customer_accounts; cid uuid; m text := right(regexp_replace(coalesce(p->>'mobile', ''), '\D', '', 'g'), 10);
        nm text := trim(coalesce(p->>'name', '')); lang text := coalesce(nullif(p->>'preferred_lang', ''), 'te');
        prev customers; cw boolean := coalesce((p->>'consent_whatsapp')::boolean, false);
        cs boolean := coalesce((p->>'consent_sms')::boolean, false); cc boolean := coalesce((p->>'consent_calls')::boolean, false);
begin
  select * into a from customer_accounts where user_id = auth.uid();
  if not found then raise exception 'Please sign in as a customer' using errcode = 'P0001'; end if;
  if lang not in ('te', 'en') then lang := 'te'; end if;
  cid := a.customer_id;
  if cid is null then
    if length(nm) < 2 then raise exception 'Please enter your name' using errcode = 'P0001'; end if;
    if m !~ '^[6-9][0-9]{9}$' then raise exception 'Please enter a 10-digit mobile number' using errcode = 'P0001'; end if;
    select c.id into cid from customers c
     where a.email <> '' and lower(c.email) = a.email and right(regexp_replace(coalesce(c.mobile, ''), '\D', '', 'g'), 10) = m
       and not exists (select 1 from customer_accounts x where x.customer_id = c.id)
     order by c.created_at limit 1;
    if cid is null then
      insert into customers (name, mobile, email, preferred_lang, tags) values (nm, m, nullif(a.email, ''), lang, '{portal}') returning id into cid;
    end if;
    update customer_accounts set customer_id = cid, linked_at = now() where user_id = auth.uid();
    insert into audit_log (actor, action, entity, entity_id, data) values (auth.uid(), 'portal_linked', 'customer', cid::text, jsonb_build_object('email', a.email));
  end if;
  select * into prev from customers where id = cid;
  update customers set
    name_te = nullif(trim(coalesce(p->>'name_te', '')), ''),
    gender = nullif(p->>'gender', ''), dob = nullif(p->>'dob', '')::date,
    address = nullif(trim(coalesce(p->>'address', '')), ''), city = nullif(trim(coalesce(p->>'city', '')), ''),
    district = nullif(trim(coalesce(p->>'district', '')), ''), pincode = nullif(regexp_replace(coalesce(p->>'pincode', ''), '\D', '', 'g'), ''),
    preferred_lang = lang, consent_whatsapp = cw, consent_sms = cs, consent_calls = cc,
    consent_at = case when (cw, cs, cc) is distinct from (prev.consent_whatsapp, prev.consent_sms, prev.consent_calls) then now() else prev.consent_at end
  where id = cid;
  return portal_customer_json(cid);
end $$;

-- ---------------------------------------------------------------- portal: requests
create or replace function crm.portal_requests() returns table (
  number text, dept text, dept_te text, service text, service_te text, step_label text, step_label_te text, outcome text,
  created_at timestamptz, expected_date date, service_date date, total bigint, paid bigint, refunded bigint)
language sql stable security definer set search_path = crm, public as $$
  select j.number, d.name, coalesce(d.name_te, d.name), s.name, coalesce(s.name_te, s.name), w.label, coalesce(w.label_te, w.label),
         coalesce(w.outcome, 'open'), j.created_at, j.expected_date, j.service_date, j.total, j.paid, j.refunded
  from jobs j join departments d on d.id = j.department_id left join services s on s.id = j.service_id
  left join workflow_steps w on w.department_id = j.department_id and w.key = j.step_key
  where j.customer_id = crm.my_customer_id() and crm.my_customer_id() is not null
  order by j.created_at desc
$$;

create or replace function crm.portal_request(p_number text) returns jsonb language plpgsql stable security definer set search_path = crm, public as $$
declare cid uuid := my_customer_id(); r record;
begin
  if cid is null then return null; end if;
  select j.*, d.name as dept, coalesce(d.name_te, d.name) as dept_te, s.name as service, coalesce(s.name_te, s.name) as service_te,
         w.label as step_label, coalesce(w.label_te, w.label) as step_label_te, coalesce(w.outcome, 'open') as outcome
    into r
    from jobs j join departments d on d.id = j.department_id left join services s on s.id = j.service_id
    left join workflow_steps w on w.department_id = j.department_id and w.key = j.step_key
   where j.number = upper(trim(p_number)) and j.customer_id = cid;
  if not found then return null; end if;
  return jsonb_build_object(
    'number', r.number, 'dept', r.dept, 'dept_te', r.dept_te, 'service', r.service, 'service_te', r.service_te,
    'step_label', r.step_label, 'step_label_te', r.step_label_te, 'outcome', r.outcome,
    'steps', request_steps(r.department_id, r.step_key),
    'created_at', r.created_at, 'updated_at', r.updated_at, 'wanted_date', r.wanted_date, 'expected_date', r.expected_date,
    'service_date', r.service_date, 'ext_ref', r.ext_ref, 'persons', r.persons,
    'govt_fee', r.govt_fee, 'service_charge', r.service_charge, 'discount', r.discount, 'total', r.total, 'paid', r.paid, 'refunded', r.refunded,
    'people', (select coalesce(jsonb_agg(jsonb_build_object('name', c.name, 'relation', c.relation) order by c.name), '[]')
               from job_people p join customers c on c.id = p.customer_id where p.job_id = r.id),
    'documents', (select coalesce(jsonb_agg(jsonb_build_object('name', jd.name, 'received', coalesce(jd.received, false), 'uploaded', jd.file_id is not null) order by jd.name), '[]')
                  from job_documents jd where jd.job_id = r.id),
    'files', (select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'created_at', f.created_at, 'delete_after', f.delete_after) order by f.created_at desc), '[]')
              from customer_files f where f.job_id = r.id and f.source = 'portal'),
    'payments', (select coalesce(jsonb_agg(jsonb_build_object('receipt_no', p.receipt_no, 'kind', p.kind, 'amount', p.amount, 'mode', p.mode, 'at', p.at) order by p.at), '[]')
                 from payments p where p.job_id = r.id),
    -- timeline the customer may see: steps, payments and notes marked for the customer (never internal notes or staff names)
    'timeline', (select coalesce(jsonb_agg(x order by (x->>'at') desc), '[]') from (
        select jsonb_build_object('at', e.at, 'kind', e.kind,
                 'label', coalesce(w2.label, e.to_step), 'label_te', coalesce(w2.label_te, w2.label, e.to_step),
                 'note', case when e.kind = 'note' then e.note end,
                 'amount', case when e.kind = 'payment' then e.data->'amount' end,
                 'pay_kind', case when e.kind = 'payment' then e.data->>'kind' end) as x
        from job_events e left join workflow_steps w2 on w2.department_id = r.department_id and w2.key = e.to_step
        where e.job_id = r.id and (e.kind in ('created', 'step', 'payment') or (e.kind = 'note' and e.public))) t));
end $$;

-- Services a customer may ask for online (active services of active departments)
create or replace function crm.portal_services() returns table (
  id uuid, dept_code text, dept text, dept_te text, name text, name_te text, govt_fee bigint, service_charge bigint,
  pricing_unit text, docs_required text[], sla_days int)
language sql stable security definer set search_path = crm, public as $$
  select s.id, d.code, d.name, coalesce(d.name_te, d.name), s.name, coalesce(s.name_te, s.name), s.govt_fee, s.service_charge,
         s.pricing_unit, s.docs_required, s.sla_days
  from services s join departments d on d.id = s.department_id
  where s.active and d.active and crm.my_customer_id() is not null
  order by d.sort, s.name
$$;

-- A customer asks for a service. AGS staff confirm the price and details; the number comes from the database.
create or replace function crm.portal_new_request(p_service uuid, p_people uuid[] default '{}', p_wanted date default null, p_note text default null)
returns text language plpgsql security definer set search_path = crm, public as $$
declare cid uuid := my_customer_id(); s services; dact boolean; fam uuid; n int; jid uuid; num text; ppl uuid[]; mult int;
begin
  if cid is null then raise exception 'Please complete your profile first' using errcode = 'P0001'; end if;
  select count(*) into n from jobs where customer_id = cid and created_by is null and created_at > now() - interval '1 day';
  if n >= 10 then raise exception 'Too many requests today. Please call AGS.' using errcode = 'P0001'; end if;
  select * into s from services where id = p_service and active;
  select active into dact from departments where id = s.department_id;
  if s.id is null or not coalesce(dact, false) then raise exception 'This service is not available online' using errcode = 'P0001'; end if;
  if p_wanted is not null and p_wanted < (now() at time zone 'Asia/Kolkata')::date then raise exception 'Choose today or a later date' using errcode = 'P0001'; end if;
  select family_id into fam from customers where id = cid;
  -- the customer plus family members that really belong to their family
  ppl := array[cid] || coalesce(array(select c.id from customers c where c.id = any(coalesce(p_people, '{}')) and c.id <> cid
                                       and fam is not null and c.family_id = fam), '{}');
  mult := case when s.pricing_unit = 'person' then cardinality(ppl) else 1 end;
  insert into jobs (department_id, service_id, customer_id, family_id, persons, wanted_date, govt_fee, service_charge, contact_channel, details)
  values (s.department_id, s.id, cid, fam, cardinality(ppl), p_wanted, s.govt_fee * mult, s.service_charge * mult, 'portal',
          jsonb_build_object('source', 'portal'))
  returning id, number into jid, num;
  insert into job_people (job_id, customer_id, role) select jid, x, case when x = cid then 'applicant' else 'family' end from unnest(ppl) x on conflict do nothing;
  insert into job_documents (job_id, name) select jid, d from unnest(s.docs_required) d on conflict do nothing;
  if nullif(trim(coalesce(p_note, '')), '') is not null then
    insert into job_events (job_id, kind, note, public, data) values (jid, 'note', left(trim(p_note), 1000), true, '{"from":"customer"}');
  end if;
  return num;
end $$;

-- ---------------------------------------------------------------- portal: family
create or replace function crm.portal_family() returns table (id uuid, name text, name_te text, relation text, gender text, dob date)
language sql stable security definer set search_path = crm, public as $$
  select c.id, c.name, c.name_te, c.relation, c.gender, c.dob
  from customers me join customers c on c.family_id = me.family_id and c.id <> me.id
  where me.id = crm.my_customer_id() and me.family_id is not null
  order by c.created_at
$$;

create or replace function crm.portal_add_family_member(p jsonb) returns uuid language plpgsql security definer set search_path = crm, public as $$
declare cid uuid := my_customer_id(); fam uuid; nm text := trim(coalesce(p->>'name', '')); new_id uuid; n int;
begin
  if cid is null then raise exception 'Please complete your profile first' using errcode = 'P0001'; end if;
  if length(nm) < 2 then raise exception 'Please enter the name' using errcode = 'P0001'; end if;
  select family_id into fam from customers where id = cid;
  if fam is null then
    insert into families (name) select name || ' family' from customers where id = cid returning families.id into fam;
    update customers set family_id = fam where id = cid;
  end if;
  select count(*) into n from customers where family_id = fam;
  if n >= 16 then raise exception 'A family can have up to 15 members here. Please call AGS for more.' using errcode = 'P0001'; end if;
  insert into customers (name, name_te, relation, gender, dob, family_id, preferred_lang, tags)
  values (nm, nullif(trim(coalesce(p->>'name_te', '')), ''), nullif(trim(coalesce(p->>'relation', '')), ''),
          nullif(p->>'gender', ''), nullif(p->>'dob', '')::date, fam, 'te', '{portal}')
  returning customers.id into new_id;
  return new_id;
end $$;

-- Removing a member only takes them out of the family list; their record and past requests stay with AGS.
create or replace function crm.portal_remove_family_member(p_id uuid) returns void language plpgsql security definer set search_path = crm, public as $$
declare cid uuid := my_customer_id();
begin
  update customers c set family_id = null
   where c.id = p_id and c.id <> cid and c.family_id = (select family_id from customers where id = cid)
     and not exists (select 1 from customer_accounts a where a.customer_id = c.id);
  if not found then raise exception 'Not found' using errcode = 'P0001'; end if;
end $$;

-- ---------------------------------------------------------------- portal: documents (private bucket, customer's own folder)
-- Files go to crm-files/portal/<customer id>/… ; the customer can add and open only their own folder.
create policy portal_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'crm-files' and crm.my_customer_id() is not null and name like 'portal/' || crm.my_customer_id()::text || '/%');
create policy portal_files_read on storage.objects for select to authenticated
  using (bucket_id = 'crm-files' and crm.my_customer_id() is not null and name like 'portal/' || crm.my_customer_id()::text || '/%');

create or replace function crm.portal_add_file(p_path text, p_kind text, p_job_number text default null, p_consent boolean default false)
returns uuid language plpgsql security definer set search_path = crm, public as $$
declare cid uuid := my_customer_id(); jid uuid; dept uuid; step text; closed boolean := false; fid uuid; k text := left(trim(coalesce(p_kind, '')), 80);
begin
  if cid is null then raise exception 'Please complete your profile first' using errcode = 'P0001'; end if;
  if not coalesce(p_consent, false) then raise exception 'Please agree before uploading' using errcode = 'P0001'; end if;
  if p_path is null or p_path not like 'portal/' || cid::text || '/%' then raise exception 'Not allowed' using errcode = 'P0001'; end if;
  if not exists (select 1 from storage.objects where bucket_id = 'crm-files' and name = p_path) then raise exception 'Upload not found' using errcode = 'P0001'; end if;
  if k = '' then k := 'Document'; end if;
  if nullif(trim(coalesce(p_job_number, '')), '') is not null then
    select j.id, j.department_id, j.step_key into jid, dept, step from jobs j where j.number = upper(trim(p_job_number)) and j.customer_id = cid;
    if jid is null then raise exception 'Request not found' using errcode = 'P0001'; end if;
    select coalesce(outcome, 'open') <> 'open' into closed from workflow_steps where department_id = dept and key = step;
  end if;
  insert into customer_files (customer_id, kind, storage_path, job_id, source, consent_at, delete_after)
  values (cid, k, p_path, jid, 'portal', now(), case when coalesce(closed, false) then (now() at time zone 'Asia/Kolkata')::date + 30 end)
  returning id into fid;
  if jid is not null then update job_documents set file_id = fid where job_id = jid and name = k and file_id is null; end if;
  return fid;
end $$;

create or replace function crm.portal_files() returns table (id uuid, kind text, storage_path text, job_number text, created_at timestamptz, delete_after date)
language sql stable security definer set search_path = crm, public as $$
  select f.id, f.kind, f.storage_path, j.number, f.created_at, f.delete_after
  from customer_files f left join jobs j on j.id = f.job_id
  where f.customer_id = crm.my_customer_id() and crm.my_customer_id() is not null and f.source = 'portal'
  order by f.created_at desc
$$;

-- Customer uploads are kept until 30 days after the request is finished (done, failed or cancelled), then deleted.
create or replace function crm.job_close_files() returns trigger language plpgsql security definer set search_path = crm, public as $$
begin
  if coalesce((select outcome from workflow_steps where department_id = new.department_id and key = new.step_key), 'open') <> 'open' then
    update customer_files set delete_after = (now() at time zone 'Asia/Kolkata')::date + 30
     where job_id = new.id and source = 'portal' and delete_after is null;
  else
    update customer_files set delete_after = null where job_id = new.id and source = 'portal';   -- request re-opened
  end if;
  return new;
end $$;
drop trigger if exists jobs_close_files on jobs;
create trigger jobs_close_files after update of step_key on jobs for each row when (new.step_key is distinct from old.step_key)
  execute function crm.job_close_files();

-- Owner / manager: files whose delete date has passed. The app removes the stored file, then calls files_deleted().
create or replace function crm.files_due() returns table (id uuid, storage_path text, kind text, delete_after date)
language sql stable security definer set search_path = crm, public as $$
  select f.id, f.storage_path, f.kind, f.delete_after from customer_files f
  where crm.is_admin() and f.delete_after is not null and f.delete_after <= (now() at time zone 'Asia/Kolkata')::date
  order by f.delete_after limit 200
$$;
create or replace function crm.files_deleted(p_ids uuid[]) returns int language plpgsql security definer set search_path = crm, public as $$
declare n int;
begin
  if not is_admin() then raise exception 'Not allowed' using errcode = 'P0001'; end if;
  delete from customer_files where id = any(p_ids) and delete_after is not null and delete_after <= (now() at time zone 'Asia/Kolkata')::date;
  get diagnostics n = row_count;
  insert into audit_log (actor, action, entity, entity_id, data) values (auth.uid(), 'files_auto_deleted', 'customer_files', '', jsonb_build_object('count', n));
  return n;
end $$;

-- ---------------------------------------------------------------- portal: privacy requests (copy of my data / delete my data)
create or replace function crm.portal_data_request(p_kind text, p_note text default null) returns void
language plpgsql security definer set search_path = crm, public as $$
declare cid uuid := my_customer_id();
begin
  if cid is null then raise exception 'Please complete your profile first' using errcode = 'P0001'; end if;
  if p_kind not in ('copy', 'delete', 'correct') then raise exception 'Unknown request' using errcode = 'P0001'; end if;
  if exists (select 1 from tasks where customer_id = cid and not coalesce(done, false) and title like 'Privacy:%') then
    raise exception 'We already have your request. AGS will contact you.' using errcode = 'P0001';
  end if;
  insert into tasks (title, customer_id, due_at)
  values ('Privacy: customer asks to ' || case p_kind when 'copy' then 'get a copy of their data' when 'delete' then 'delete their data'
          else 'correct their data' end || coalesce(' – ' || left(nullif(trim(p_note), ''), 300), ''), cid, now() + interval '7 days');
  insert into audit_log (actor, action, entity, entity_id, data) values (auth.uid(), 'privacy_request', 'customer', cid::text, jsonb_build_object('kind', p_kind));
end $$;

-- ---------------------------------------------------------------- grants
-- Postgres lets everyone (PUBLIC, so also anon) run a new function. Take that away from every crm function, then grant
-- each one to the roles that need it. Every later migration that adds a function must end with the same revoke.
revoke execute on all functions in schema crm from public, anon;
grant execute on function
  crm.my_role(), crm.is_staff(), crm.is_admin(), crm.staff_uid(), crm.my_customer_id(), crm.fy_code(timestamptz),
  crm.dashboard(date, date), crm.report(date, date), crm.cash_expected(uuid, date), crm.add_customer_id(uuid, text, text),
  crm.reveal_customer_id(uuid), crm.ttd_devotees(boolean), crm.invite_staff(text, staff_role, text),
  crm.portal_me(), crm.portal_save_profile(jsonb), crm.portal_requests(), crm.portal_request(text), crm.portal_services(),
  crm.portal_new_request(uuid, uuid[], date, text), crm.portal_family(), crm.portal_add_family_member(jsonb),
  crm.portal_remove_family_member(uuid), crm.portal_add_file(text, text, text, boolean), crm.portal_files(),
  crm.files_due(), crm.files_deleted(uuid[]), crm.portal_data_request(text, text), crm.track_request(text, text)
to authenticated;
grant execute on function crm.track_request(text, text) to anon;
