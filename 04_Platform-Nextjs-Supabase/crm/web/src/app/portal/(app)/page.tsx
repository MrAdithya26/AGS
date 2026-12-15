import Link from 'next/link';
import { ChevronRight, Plus } from 'lucide-react';
import { portal } from '@/lib/portal';
import { fmtDate } from '@/lib/format';
import { Badge, EmptyState, outcomeTone } from '@/components/ui/surface';
import type { Key } from '@/lib/i18n/dict';

export const metadata = { title: 'My requests' };

type Row = { number: string; dept: string; dept_te: string; service: string | null; service_te: string | null; step_label: string | null; step_label_te: string | null;
  outcome: string; created_at: string; expected_date: string | null; service_date: string | null };

export default async function MyRequests() {
  const { sb, me, t, pick } = await portal();
  const { data } = await sb.rpc('portal_requests');
  const rows = (data ?? []) as Row[];
  return (<>
    <div className="mb-4 flex items-center gap-3">
      <div className="min-w-0">
        <h1 className="m-0 text-xl font-semibold">{t('portal.nav.requests')}</h1>
        <p className="m-0 text-sm text-muted">{pick(me?.customer?.name, me?.customer?.name_te)} · {t('prof.customerNo')} <span className="num">{me?.customer?.code}</span></p>
      </div>
      <Link href="/portal/new" className="btn primary ml-auto"><Plus className="size-4" aria-hidden />{t('portal.nav.new')}</Link>
    </div>
    {rows.length === 0 ? (
      <div className="rounded-lg border border-line bg-surface shadow-xs">
        <EmptyState title={t('req.none')} hint={t('req.noneHint')} action={<Link href="/portal/new" className="btn primary">{t('portal.nav.new')}</Link>} />
      </div>
    ) : (
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {rows.map(r => (
          <li key={r.number}>
            <Link href={`/portal/r/${encodeURIComponent(r.number)}`} className="flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-ink no-underline shadow-xs hover:border-line-strong">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{pick(r.service, r.service_te) || pick(r.dept, r.dept_te)}</span>
                  <Badge tone={outcomeTone(r.outcome)} dot>{pick(r.step_label, r.step_label_te) || t(`outcome.${r.outcome}` as Key)}</Badge>
                </div>
                <div className="mt-0.5 text-sm text-muted">
                  <span className="num">{r.number}</span> · {t('req.created')} {fmtDate(r.created_at)}
                  {r.service_date ? <> · {t('req.serviceDate')} {fmtDate(r.service_date)}</> : r.expected_date && r.outcome === 'open' ? <> · {t('req.expected')} {fmtDate(r.expected_date)}</> : null}
                </div>
              </div>
              <ChevronRight className="size-5 shrink-0 text-faint" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    )}
  </>);
}
