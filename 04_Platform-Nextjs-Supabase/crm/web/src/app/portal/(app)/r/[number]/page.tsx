import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { portal } from '@/lib/portal';
import { fmtDate, fmtDateTime, inr } from '@/lib/format';
import { Badge, Card, outcomeTone } from '@/components/ui/surface';
import { StepProgress, type StepItem } from '@/components/portal/StepProgress';
import DocUpload from '@/components/portal/DocUpload';
import type { Key } from '@/lib/i18n/dict';

type Detail = {
  number: string; dept: string; dept_te: string; service: string | null; service_te: string | null; step_label: string | null; step_label_te: string | null;
  outcome: string; steps: StepItem[]; created_at: string; updated_at: string; wanted_date: string | null; expected_date: string | null; service_date: string | null;
  ext_ref: string | null; persons: number; govt_fee: number; service_charge: number; discount: number; total: number; paid: number; refunded: number;
  people: { name: string; relation: string | null }[]; documents: { name: string; received: boolean; uploaded: boolean }[];
  files: { id: string; kind: string; created_at: string; delete_after: string | null }[];
  payments: { receipt_no: string; kind: string; amount: number; mode: string; at: string }[];
  timeline: { at: string; kind: string; label: string | null; label_te: string | null; note: string | null; amount: number | null; pay_kind: string | null }[];
};

export async function generateMetadata({ params }: { params: Promise<{ number: string }> }) {
  return { title: decodeURIComponent((await params).number) };
}

export default async function RequestPage({ params }: { params: Promise<{ number: string }> }) {
  const number = decodeURIComponent((await params).number);
  const { sb, me, lang, t, pick } = await portal();
  const { data } = await sb.rpc('portal_request', { p_number: number });
  const r = data as Detail | null;
  if (!r || !me?.customer) notFound();
  const open = r.outcome === 'open';
  const balance = r.total - (r.paid - r.refunded);
  const evText = (e: Detail['timeline'][number]) =>
    e.kind === 'created' ? t('ev.created')
    : e.kind === 'step' ? pick(e.label, e.label_te)
    : e.kind === 'payment' ? `${e.pay_kind === 'refund' ? t('ev.refund') : t('ev.payment')} · ${inr(e.amount)}`
    : `${t('ev.note')}: ${e.note}`;

  return (<>
    <Link href="/portal" className="mb-3 inline-flex items-center gap-1 text-sm"><ChevronLeft className="size-4" aria-hidden />{t('portal.nav.requests')}</Link>
    <div className="mb-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="m-0 text-xl font-semibold">{pick(r.service, r.service_te) || pick(r.dept, r.dept_te)}</h1>
        <Badge tone={outcomeTone(r.outcome)} dot>{pick(r.step_label, r.step_label_te) || t(`outcome.${r.outcome}` as Key)}</Badge>
      </div>
      <p className="m-0 mt-1 text-sm text-muted">
        <span className="num">{r.number}</span> · {pick(r.dept, r.dept_te)} · {t('req.created')} {fmtDate(r.created_at)}
      </p>
    </div>

    <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
      <Card title={t('req.steps')}>
        <StepProgress steps={r.steps} lang={lang} failed={r.outcome === 'failed' || r.outcome === 'cancelled'} />
        <dl className="mt-4 mb-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          {r.service_date && <><dt className="text-muted">{t('req.serviceDate')}</dt><dd className="m-0">{fmtDate(r.service_date)}</dd></>}
          {r.expected_date && open && <><dt className="text-muted">{t('req.expected')}</dt><dd className="m-0">{fmtDate(r.expected_date)}</dd></>}
          {r.ext_ref && <><dt className="text-muted">{t('req.ref')}</dt><dd className="num m-0">{r.ext_ref}</dd></>}
          {r.people.length > 0 && <><dt className="text-muted">{t('req.people')}</dt><dd className="m-0">{r.people.map(p => p.name + (p.relation ? ` (${p.relation})` : '')).join(', ')}</dd></>}
        </dl>
      </Card>

      <Card title={t('req.money')}>
        <table className="w-full text-sm"><tbody>
          <tr><td className="py-1 text-muted">{t('req.govtFee')}</td><td className="num py-1 text-right">{inr(r.govt_fee)}</td></tr>
          <tr><td className="py-1 text-muted">{t('req.serviceCharge')}</td><td className="num py-1 text-right">{inr(r.service_charge)}</td></tr>
          {r.discount > 0 && <tr><td className="py-1 text-muted">{t('req.discount')}</td><td className="num py-1 text-right">− {inr(r.discount)}</td></tr>}
          <tr className="border-t border-line font-semibold"><td className="py-1.5">{t('req.total')}</td><td className="num py-1.5 text-right">{inr(r.total)}</td></tr>
          <tr><td className="py-1 text-muted">{t('req.paid')}</td><td className="num py-1 text-right">{inr(r.paid)}</td></tr>
          {r.refunded > 0 && <tr><td className="py-1 text-muted">{t('req.refunded')}</td><td className="num py-1 text-right">{inr(r.refunded)}</td></tr>}
          {open && balance > 0 && <tr className="font-semibold text-warning"><td className="py-1">{t('req.balance')}</td><td className="num py-1 text-right">{inr(balance)}</td></tr>}
        </tbody></table>
        {r.paid === 0 && open && <p className="mt-2 mb-0 text-xs text-muted">{t('req.priceNote')}</p>}
        {r.payments.length > 0 && <ul className="mt-3 mb-0 list-none border-t border-line p-0 pt-2 text-xs text-muted">
          {r.payments.map(p => <li key={p.receipt_no} className="flex justify-between py-0.5"><span className="num">{p.receipt_no} · {p.mode}</span><span>{fmtDate(p.at)}</span></li>)}
        </ul>}
      </Card>

      {r.documents.length > 0 && <Card title={t('req.documents')}>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
          {r.documents.map(d => <li key={d.name} className="flex items-center justify-between gap-2">
            <span>{d.name}</span>
            <Badge tone={d.received ? 'success' : d.uploaded ? 'info' : 'warning'}>{d.received ? t('req.docReceived') : d.uploaded ? t('req.docUploaded') : t('req.docMissing')}</Badge>
          </li>)}
        </ul>
      </Card>}

      {open && <Card title={t('req.uploadFor')}>
        <DocUpload customerId={me.customer.id} requests={[{ number: r.number, label: r.number }]} fixedRequest={r.number}
          kinds={r.documents.filter(d => !d.received).map(d => d.name)} labels={{
            kind: t('docs.kind'), kindHint: t('docs.kindHint'), forRequest: t('docs.forRequest'), noRequest: t('docs.noRequest'), file: t('docs.file'),
            consent: t('docs.consent'), aadhaarTip: t('docs.aadhaarTip'), send: t('docs.send'), sending: t('docs.sending'), done: t('docs.done'),
            tooBig: t('docs.tooBig'), badType: t('docs.badType'), needConsent: t('docs.needConsent') }} />
      </Card>}

      <Card title={t('req.timeline')} className="md:col-span-2">
        <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
          {r.timeline.map((e, i) => <li key={i} className="border-l-2 border-line pl-3">
            <div className="text-sm text-ink">{evText(e)}</div>
            <div className="text-xs text-muted">{fmtDateTime(e.at)}</div>
          </li>)}
        </ol>
      </Card>
    </div>
  </>);
}
