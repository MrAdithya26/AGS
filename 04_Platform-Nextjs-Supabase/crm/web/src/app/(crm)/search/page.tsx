import Link from 'next/link';
import { currentStaff } from '@/lib/supabase/server';
import { getT } from '@/lib/i18n/server';
import { fmtDate, inr, digits } from '@/lib/format';
import { Card, PageHeader, Badge, EmptyState, outcomeTone } from '@/components/ui/surface';

export const metadata = { title: 'Search' };

/** Characters that would break a PostgREST filter are removed; row security still limits what each person sees. */
const clean = (s: string) => s.replace(/[%,().:*\\"']/g, ' ').trim();

type JobRow = { id: string; number: string; step_label: string | null; outcome: string; dept: string; total: number; paid: number; created_at: string; customer_id: string | null; ext_ref: string | null };
type CustRow = { id: string; code: string; name: string; mobile: string | null; city: string | null };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams; const term = clean(q); const { t } = await getT(); const { sb } = await currentStaff();
  let jobs: JobRow[] = [], custs: CustRow[] = [];
  if (term.length >= 3) {
    const mobile = digits(term).slice(-10); const upper = term.toUpperCase();
    const custQ = sb.from('customers').select('id, code, name, mobile, city').limit(20);
    const [{ data: c }, { data: j }] = await Promise.all([
      mobile.length >= 6 ? custQ.ilike('mobile', `%${mobile}%`) : /^C\d+$/.test(upper) ? custQ.eq('code', upper) : custQ.or(`name.ilike.%${term}%,name_te.ilike.%${term}%`),
      sb.from('job_view').select('id, number, step_label, outcome, dept, total, paid, created_at, customer_id, ext_ref')
        .or(`number.ilike.%${upper}%,ext_ref.ilike.%${term}%`).order('created_at', { ascending: false }).limit(20),
    ]);
    custs = (c ?? []) as CustRow[]; jobs = (j ?? []) as JobRow[];
    // Requests of the customers found by mobile / name
    if (custs.length && jobs.length < 20) {
      const { data: more } = await sb.from('job_view').select('id, number, step_label, outcome, dept, total, paid, created_at, customer_id, ext_ref')
        .in('customer_id', custs.map(x => x.id)).order('created_at', { ascending: false }).limit(20 - jobs.length);
      const seen = new Set(jobs.map(x => x.id)); jobs = [...jobs, ...((more ?? []) as JobRow[]).filter(x => !seen.has(x.id))];
    }
  }
  const nameOf = new Map(custs.map(c => [c.id, c.name]));
  return (<>
    <PageHeader title={t('search.title')} subtitle={term ? `“${q}”` : undefined} />
    <div className="content flex flex-col gap-4">
      {term.length < 3 ? <Card><EmptyState title={t('search.title')} hint={t('search.hint')} /></Card> : <>
        <Card title={`${t('search.requests')} · ${jobs.length}`} flush>
          {jobs.length ? <div className="overflow-x-auto"><table className="t"><tbody>{jobs.map(j => <tr key={j.id}>
            <td className="nowrap"><Link href={`/jobs/${j.id}`} className="font-semibold text-primary hover:underline">{j.number}</Link><div className="text-xs text-muted">{fmtDate(j.created_at)}</div></td>
            <td>{j.dept}{j.ext_ref ? <div className="text-xs text-muted">{j.ext_ref}</div> : null}{j.customer_id && nameOf.get(j.customer_id) ? <div className="text-xs text-muted">{nameOf.get(j.customer_id)}</div> : null}</td>
            <td><Badge tone={outcomeTone(j.outcome)} dot>{j.step_label ?? j.outcome}</Badge></td>
            <td className="right">{inr(j.total)}<div className="text-xs text-muted">paid {inr(j.paid)}</div></td>
          </tr>)}</tbody></table></div> : <EmptyState title={t('search.none')} />}
        </Card>
        <Card title={`${t('search.customers')} · ${custs.length}`} flush>
          {custs.length ? <div className="overflow-x-auto"><table className="t"><tbody>{custs.map(c => <tr key={c.id}>
            <td className="nowrap"><Link href={`/customers/${c.id}`} className="font-semibold text-primary hover:underline">{c.code}</Link></td>
            <td>{c.name}</td><td className="nowrap num">{c.mobile ?? '—'}</td><td>{c.city ?? ''}</td>
          </tr>)}</tbody></table></div> : <EmptyState title={t('search.none')} />}
        </Card>
      </>}
    </div>
  </>);
}
