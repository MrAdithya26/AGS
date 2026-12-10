-- AGS Platform P1 · 0011 money safety, access fixes and AGS request / receipt numbers (10 Dec 2026)
-- Audit findings fixed: S1 (job money columns), S2 (payments editable / backdated), S4 (refund limit),
-- S7 (counters writable), S11 (other staff's cash). New numbers: AGS-<DEPT>-<DDMMYY>-<NNNN>,
-- AGS-RCP-<FY>-<NNNNN> (receipts) and AGS-RFD-<FY>-<NNNNN> (refunds). Old numbers are kept unchanged.
set local search_path = crm, public, extensions;

-- ---------------------------------------------------------------- department plan codes
alter table departments add column if not exists short_code text;
update departments d set short_code = m.sc from (values
  ('TTD','TTD'), ('TRAIN','TRN'), ('BUS','BUS'), ('FLIGHT','FLT'), ('AADHAAR','ADH'), ('PAN','PAN'),
  ('VOTER_ID','OTH'), ('CERTIFICATES','CRT'), ('RATION_PENSION','RAT'), ('GOVT_SCHEMES','OTH'),
  ('PASSPORT','PSP'), ('TRANSPORT_RTO','RTO'), ('TAX_BUSINESS','TAX'), ('INSURANCE','INS'),
  ('EXAMS_JOBS','EXM'), ('BILL_PAYMENTS','BIL'), ('BANKING','BNK'), ('COUNTER','CTR'), ('OTHER','OTH')
) as m(code, sc) where d.code = m.code and d.short_code is null;
update departments set short_code = 'OTH' where short_code is null;   -- departments the owner added himself
alter table departments alter column short_code set default 'OTH',
  alter column short_code set not null,
  add constraint departments_short_code_check check (short_code ~ '^[A-Z]{3}$');

-- Departments from the master plan that did not exist yet. Switched off until the owner adds services and prices.
insert into departments (code, name, name_te, kind, job_prefix, sort, active, short_code) values
  ('TEMPLES', 'Temples', 'దేవాలయాలు', 'application', 'AGS', 20, false, 'TMP'),
  ('HOTEL', 'Hotel', 'హోటల్', 'travel', 'TRV', 21, false, 'HTL'),
  ('SCHOLARSHIPS', 'Scholarships', 'స్కాలర్‌షిప్‌లు', 'application', 'AGS', 22, false, 'SCH'),
  ('EDUCATION', 'Education', 'విద్య', 'application', 'AGS', 23, false, 'EDU'),
  ('EPFO', 'EPFO', 'ఈపీఎఫ్‌ఓ', 'application', 'AGS', 24, false, 'EPF'),
  ('LAND', 'Land', 'భూమి', 'application', 'AGS', 25, false, 'LND'),
  ('VEHICLE', 'Vehicle', 'వాహనం', 'application', 'AGS', 26, false, 'VEH')
on conflict (code) do nothing;
-- Same workflow steps and form fields as an existing department of the same kind
insert into workflow_steps (department_id, key, label, label_te, sort, outcome, template_key)
select n.id, w.key, w.label, w.label_te, w.sort, w.outcome, w.template_key
from departments n
join lateral (select id, form_fields from departments t where t.kind = n.kind and t.code in ('TRAIN','PAN') limit 1) src on true
join workflow_steps w on w.department_id = src.id
where n.code in ('TEMPLES','HOTEL','SCHOLARSHIPS','EDUCATION','EPFO','LAND','VEHICLE')
on conflict (department_id, key) do nothing;
update departments n set form_fields = t.form_fields from departments t
where n.code in ('TEMPLES','HOTEL','SCHOLARSHIPS','EDUCATION','EPFO','LAND','VEHICLE') and n.form_fields = '[]'
  and t.code = case n.kind when 'travel' then 'TRAIN' else 'PAN' end;

-- ---------------------------------------------------------------- counters (database only)
create table if not exists request_counters (
  dept_code text not null, day date not null, last int not null default 0, primary key (dept_code, day));
create table if not exists finance_counters (
  series text not null, fy text not null, last int not null default 0, primary key (series, fy));
alter table request_counters enable row level security;
alter table finance_counters enable row level security;
-- Nobody writes counters through the API; the numbering triggers (security definer) do.
drop policy if exists job_counters_write on job_counters;
drop policy if exists job_counters_update on job_counters;
revoke insert, update, delete on job_counters, request_counters, finance_counters from authenticated;
create policy request_counters_read on request_counters for select to authenticated using (is_admin());
create policy finance_counters_read on finance_counters for select to authenticated using (is_admin());

-- Indian financial year of a time, e.g. 10 Dec 2026 → '2627', 31 Mar 2027 → '2627', 1 Apr 2027 → '2728'
create or replace function crm.fy_code(p_at timestamptz) returns text language sql immutable set search_path = crm, public as $$
  select to_char(make_date(y, 1, 1), 'YY') || to_char(make_date(y + 1, 1, 1), 'YY')
  from (select (extract(year from d) - case when extract(month from d) < 4 then 1 else 0 end)::int as y
        from (select (p_at at time zone 'Asia/Kolkata')::date as d) a) b
$$;

-- ---------------------------------------------------------------- jobs: numbers and money safety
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
  new.created_by := case when is_admin() then coalesce(new.created_by, auth.uid()) else auth.uid() end;
  return new;
end $$;

create or replace function crm.job_before_update() returns trigger language plpgsql set search_path = crm, public as $$
begin
  if new.number is distinct from old.number or new.created_at is distinct from old.created_at or new.created_by is distinct from old.created_by then
    raise exception 'Booking number, creation time and creator cannot be changed' using errcode = 'P0001';
  end if;
  if (new.paid is distinct from old.paid or new.refunded is distinct from old.refunded)
     and coalesce(current_setting('crm.payments_sync', true), '') <> 'on' then
    raise exception 'Paid and refunded amounts come from payments. Add a payment or refund instead.' using errcode = 'P0001';
  end if;
  -- The official fee may still be corrected by staff (actual ticket amount, e.g. from the TTD Assistant); it is logged
  -- on the timeline. AGS's own charge and discounts are locked once money has been received.
  if (new.service_charge, new.discount) is distinct from (old.service_charge, old.discount)
     and old.paid > 0 and not crm.is_admin() then
    raise exception 'Money has been received for this booking, so only the owner or a manager can change the service charge or discount' using errcode = 'P0001';
  end if;
  new.updated_at := now();
  return new;
end $$;

create or replace function crm.job_after_change() returns trigger language plpgsql security definer set search_path = crm, public as $$
begin
  if tg_op = 'INSERT' then
    insert into job_events (job_id, kind, to_step, actor) values (new.id, 'created', new.step_key, auth.uid());
  else
    if new.step_key is distinct from old.step_key then
      insert into job_events (job_id, kind, from_step, to_step, actor) values (new.id, 'step', old.step_key, new.step_key, auth.uid());
    end if;
    if new.assigned_to is distinct from old.assigned_to then
      insert into job_events (job_id, kind, data, actor) values (new.id, 'assigned', jsonb_build_object('from', old.assigned_to, 'to', new.assigned_to), auth.uid());
    end if;
    if (new.govt_fee, new.service_charge, new.discount) is distinct from (old.govt_fee, old.service_charge, old.discount) then
      insert into job_events (job_id, kind, data, actor) values (new.id, 'price', jsonb_strip_nulls(jsonb_build_object(
        'govt_fee', case when new.govt_fee <> old.govt_fee then jsonb_build_array(old.govt_fee, new.govt_fee) end,
        'service_charge', case when new.service_charge <> old.service_charge then jsonb_build_array(old.service_charge, new.service_charge) end,
        'discount', case when new.discount <> old.discount then jsonb_build_array(old.discount, new.discount) end)), auth.uid());
    end if;
  end if;
  return new;
end $$;

-- ---------------------------------------------------------------- payments: append-only
alter table payments add column if not exists idempotency_key text;
create unique index if not exists payments_idempotency_key on payments (idempotency_key) where idempotency_key is not null;
drop policy if exists payments_update on payments;
revoke update, delete on payments from authenticated;

create or replace function crm.payment_before_insert() returns trigger language plpgsql security definer set search_path = crm, public as $$
declare v_series text; v_fy text; n int; held bigint;
begin
  if not is_admin() then new.at := now(); new.received_by := auth.uid();
  else new.at := coalesce(new.at, now()); new.received_by := coalesce(new.received_by, auth.uid()); end if;
  if new.kind = 'refund' and new.job_id is not null then
    perform 1 from jobs where id = new.job_id for update;      -- one refund at a time per booking
    select coalesce(sum(case kind when 'receipt' then amount else -amount end), 0) into held from payments where job_id = new.job_id;
    if new.amount > held then
      raise exception 'Refund of % paise is more than the % paise still held for this booking', new.amount, held using errcode = 'P0001';
    end if;
  end if;
  if new.receipt_no is null or new.receipt_no = '' or not is_admin() then
    v_series := case when new.kind = 'refund' then 'RFD' else 'RCP' end; v_fy := fy_code(new.at);
    insert into finance_counters (series, fy, last) values (v_series, v_fy, 1)
      on conflict (series, fy) do update set last = finance_counters.last + 1 returning last into n;
    new.receipt_no := 'AGS-' || v_series || '-' || v_fy || '-' || lpad(n::text, 5, '0');
  end if;
  return new;
end $$;

create or replace function crm.payments_sync() returns trigger language plpgsql security definer set search_path = crm, public as $$
declare j uuid := coalesce(new.job_id, old.job_id);
begin
  if j is not null then
    perform set_config('crm.payments_sync', 'on', true);
    update jobs set paid = coalesce((select sum(amount) from payments where job_id = j and kind = 'receipt'), 0),
                    refunded = coalesce((select sum(amount) from payments where job_id = j and kind = 'refund'), 0)
    where id = j;
    perform set_config('crm.payments_sync', '', true);
    insert into job_events (job_id, kind, data, actor) select j, 'payment', jsonb_build_object('kind', new.kind, 'amount', new.amount, 'mode', new.mode, 'receipt_no', new.receipt_no), auth.uid() where tg_op = 'INSERT';
  end if;
  return coalesce(new, old);
end $$;

-- ---------------------------------------------------------------- cash: only your own figures (S11)
create or replace function crm.cash_expected(p_staff uuid, p_day date) returns table (cash bigint, upi bigint, other bigint, receipts int)
language plpgsql stable security definer set search_path = crm, public as $$
begin
  if not is_staff() then raise exception 'Not allowed'; end if;
  if p_staff is distinct from auth.uid() and my_role() not in ('owner', 'manager', 'accountant') then
    raise exception 'You can only see your own cash';
  end if;
  return query
  select coalesce(sum(case when mode = 'Cash' then (case kind when 'refund' then -amount else amount end) end), 0)::bigint,
         coalesce(sum(case when mode = 'UPI' then (case kind when 'refund' then -amount else amount end) end), 0)::bigint,
         coalesce(sum(case when mode not in ('Cash','UPI') then (case kind when 'refund' then -amount else amount end) end), 0)::bigint,
         count(*)::int
  from payments where received_by = p_staff and (at at time zone 'Asia/Kolkata')::date = p_day;
end $$;

-- ---------------------------------------------------------------- job audit: every update and delete
drop trigger if exists jobs_audit on jobs;
create trigger jobs_audit after update or delete on jobs for each row execute function crm.audit_row();

revoke execute on function crm.job_before_insert(), crm.job_before_update(), crm.job_after_change(),
  crm.payment_before_insert(), crm.payments_sync() from public, anon, authenticated;
grant execute on function crm.fy_code(timestamptz) to authenticated;


-- ---------------------------------------------------------------- dashboard: "last 6 months" starts on the 1st in India time (bug B4)
create or replace function crm.dashboard(p_from date, p_to date) returns jsonb language sql stable security invoker set search_path = crm, public as $$
with j as (select * from job_view),
jr as (select * from j where created_day between p_from and p_to),
pr as (select p.*, (p.at at time zone 'Asia/Kolkata')::date as day from payments p where (p.at at time zone 'Asia/Kolkata')::date between p_from and p_to),
today as (select (now() at time zone 'Asia/Kolkata')::date as d)
select jsonb_build_object(
  'received', (select coalesce(sum(amount), 0) from pr where kind = 'receipt'),
  'refunded', (select coalesce(sum(amount), 0) from pr where kind = 'refund'),
  'income', (select coalesce(sum(service_charge - discount), 0) from jr where outcome = 'success'),
  'new_jobs', (select count(*) from jr),
  'done', (select count(*) from jr where outcome = 'success'),
  'failed', (select count(*) from jr where outcome = 'failed'),
  'open', (select count(*) from j where outcome = 'open'),
  'overdue', (select count(*) from j, today where outcome = 'open' and expected_date < today.d),
  'ready', (select count(*) from j where step_key = 'ready'),
  'soon', (select count(*) from j, today where outcome in ('open', 'success') and service_date between today.d and today.d + 2),
  'unpaid', (select jsonb_build_object('n', count(*), 'amt', coalesce(sum(total - paid), 0)) from j where outcome in ('open', 'success') and total > paid),
  'refunds_due', (select jsonb_build_object('n', count(*), 'amt', coalesce(sum(paid - refunded), 0)) from j where outcome in ('failed', 'cancelled') and paid > refunded),
  'by_dept', (select coalesce(jsonb_agg(x order by (x->>'received')::bigint desc, x->>'dept'), '[]') from (
     select jsonb_build_object('dept', dept, 'kind', kind, 'n', count(*), 'done', count(*) filter (where outcome = 'success'),
       'open', count(*) filter (where outcome = 'open'), 'received', coalesce(sum(paid), 0),
       'income', coalesce(sum(service_charge - discount) filter (where outcome = 'success'), 0)) as x
     from jr group by dept, kind) s),
  'monthly', (select coalesce(jsonb_agg(x order by x->>'month'), '[]') from (
     select jsonb_build_object('month', m, 'kind', k, 'amount', a) as x from (
       select to_char(date_trunc('month', p.at at time zone 'Asia/Kolkata'), 'YYYY-MM') as m, d.kind::text as k,
              sum(case p.kind when 'refund' then -p.amount else p.amount end) as a
       from payments p join jobs jb on jb.id = p.job_id join departments d on d.id = jb.department_id
       where p.at >= (date_trunc('month', now() at time zone 'Asia/Kolkata') - interval '5 months') at time zone 'Asia/Kolkata'
       group by 1, 2) q) s),
  'staff', (select coalesce(jsonb_agg(x order by (x->>'received')::bigint desc), '[]') from (
     select jsonb_build_object('name', st.name,
       'created', (select count(*) from jr where jr.created_by = st.id),
       'done', (select count(*) from jr where jr.assigned_to = st.id and jr.outcome = 'success'),
       'open', (select count(*) from j where j.assigned_to = st.id and j.outcome = 'open'),
       'received', (select coalesce(sum(amount), 0) from pr where pr.received_by = st.id and pr.kind = 'receipt')) as x
     from staff st where st.active) s),
  'not_closed', (select coalesce(jsonb_agg(distinct st.name), '[]') from payments p join staff st on st.id = p.received_by, today
     where (p.at at time zone 'Asia/Kolkata')::date = today.d
       and not exists (select 1 from cash_closings c where c.staff_id = st.id and c.day = today.d))
) $$;
