import Link from 'next/link';
import { currentStaff } from '@/lib/supabase/server';
import { fmtDate, inr, todayIST } from '@/lib/format';
import { loadDefaultTemplates } from './actions';

type SP = { dept?: string; show?: string; q?: string; mine?: string; page?: string; error?: string; saved?: string };
const OUT: Record<string, string> = { open: 'info', success: 'ok', failed: 'off', cancelled: '' };

export default async function Jobs({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams; const { sb, staff } = await currentStaff();
  const show = sp.show || 'open';
  const [{ data: depts }, { count: tplCount }] = await Promise.all([
    sb.from('departments').select('id, name').eq('active', true).order('sort'),
    sb.from('message_templates').select('key', { count: 'exact', head: true }),
  ]);
  // Filter in the database (job_view knows each booking's outcome), newest first, 50 per page.
  const page = Math.max(1, Number(sp.page) || 1); const PER = 50;
  const today = todayIST();
  let q = sb.from('job_view').select('id, number, department_id, step_key, step_label, outcome, persons, total, paid, expected_date, service_date, created_at, assigned_to, ext_ref, customer_id, service_id, dept', { count: 'exact' })
    .order('created_at', { ascending: false }).range((page - 1) * PER, page * PER - 1);
  if (show === 'late') q = q.eq('outcome', 'open').lt('expected_date', today);
  else if (show !== 'all') q = q.eq('outcome', show);
  if (sp.dept) q = q.eq('department_id', sp.dept);
  if (sp.mine) q = q.eq('assigned_to', staff!.id);
  const t = (sp.q || '').trim().replace(/[%,()]/g, ' ');
  if (t) q = q.or(`number.ilike.%${t}%,ext_ref.ilike.%${t}%`);
  const { data, count } = await q;
  const list = (data ?? []) as any[];
  const ids = (k: string) => [...new Set(list.map(j => j[k]).filter(Boolean))] as string[];
  const [{ data: custs }, { data: svcs }] = await Promise.all([
    ids('customer_id').length ? sb.from('customers').select('id, name, mobile').in('id', ids('customer_id')) : Promise.resolve({ data: [] as any[] }),
    ids('service_id').length ? sb.from('services').select('id, name').in('id', ids('service_id')) : Promise.resolve({ data: [] as any[] }),
  ]);
  const rows = list.map(j => ({ ...j, st: { outcome: j.outcome, label: j.step_label }, customers: (custs ?? []).find((c: any) => c.id === j.customer_id), services: (svcs ?? []).find((x: any) => x.id === j.service_id), departments: { name: j.dept } }));
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER));
  const link = (o: Partial<SP>) => '/jobs?' + new URLSearchParams(Object.entries({ ...sp, error: '', saved: '', page: '', ...o }).filter(([, v]) => v) as [string, string][]).toString();
  const isAdmin = staff?.role === 'owner' || staff?.role === 'manager';
  return (<>
    <header className="top"><h1>Bookings &amp; jobs</h1><Link className="btn primary" href="/jobs/new" style={{ marginLeft: 'auto' }}>+ New booking</Link></header>
    <div className="content">
      {sp.error && <div className="err" style={{ marginBottom: 12 }}>{sp.error}</div>}
      {sp.saved && <div className="okmsg" style={{ marginBottom: 12 }}>Done.</div>}
      {!tplCount && isAdmin && <form action={loadDefaultTemplates} className="banner row">Message templates are not loaded yet.<button className="btn sm primary">Load the standard Telugu / English templates</button></form>}
      <div className="row wrap" style={{ marginBottom: 10 }}>
        {[['open', 'Open'], ['late', 'Past expected date'], ['success', 'Done'], ['failed', 'Not done'], ['cancelled', 'Cancelled'], ['all', 'All']].map(([k, l]) => <Link key={k} href={link({ show: k })} className={`chip ${show === k ? 'on' : ''}`}>{l}</Link>)}
        <Link href={link({ mine: sp.mine ? '' : '1' })} className={`chip ${sp.mine ? 'on' : ''}`}>Assigned to me</Link>
      </div>
      <form className="row wrap" style={{ marginBottom: 12 }}>
        <input type="hidden" name="show" value={show} />{sp.mine && <input type="hidden" name="mine" value="1" />}
        <select className="i" name="dept" defaultValue={sp.dept || ''} style={{ width: 'auto' }}><option value="">All departments</option>{(depts ?? []).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
        <input className="i" name="q" defaultValue={sp.q || ''} placeholder="Booking no, PNR or application no" style={{ maxWidth: 280 }} />
        <button className="btn">Filter</button>
      </form>
      <div className="tableWrap"><table className="t"><thead><tr><th>Booking</th><th>Customer</th><th>Service</th><th>Step</th><th>Date</th><th className="right">Total</th><th className="right">Paid</th></tr></thead><tbody>
        {rows.map((j: any) => <tr key={j.id}>
          <td className="nowrap"><Link href={`/jobs/${j.id}`}><b>{j.number}</b></Link><div className="muted small">{fmtDate(j.created_at)}</div></td>
          <td>{j.customers?.name || '—'}<div className="muted small">{j.customers?.mobile || ''}</div></td>
          <td>{j.services?.name || '—'}<div className="muted small">{j.departments?.name}{j.ext_ref ? ` · ${j.ext_ref}` : ''}</div></td>
          <td><span className={`badge ${OUT[j.st?.outcome ?? 'open'] ?? ''}`}>{j.st?.label || j.step_key}</span></td>
          <td className="small nowrap">{j.service_date ? fmtDate(j.service_date) : j.expected_date ? <span style={{ color: j.expected_date < today && j.st?.outcome === 'open' ? 'var(--red)' : undefined }}>due {fmtDate(j.expected_date)}</span> : '—'}</td>
          <td className="right">{inr(j.total)}</td><td className="right">{inr(j.paid)}</td></tr>)}
      </tbody></table>{!rows.length && <div className="empty">Nothing here. Use “+ New booking”.</div>}</div>
      {pages > 1 && <div className="row" style={{ marginTop: 12, justifyContent: 'flex-end' }}><span className="muted small">Page {page} of {pages} · {count} bookings</span>
        {page > 1 && <Link className="btn sm" href={link({ page: String(page - 1) })}>← Newer</Link>}{page < pages && <Link className="btn sm" href={link({ page: String(page + 1) })}>Older →</Link>}</div>}
    </div>
  </>);
}
