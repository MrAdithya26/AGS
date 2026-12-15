'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import { track, type TrackState } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { Badge, outcomeTone } from '@/components/ui/surface';
import { StepProgress } from '@/components/portal/StepProgress';
import { fmtDate, fmtDateTime } from '@/lib/format';

type L = Record<'number' | 'numberHint' | 'mobile' | 'submit' | 'checking' | 'nomatch' | 'locked' | 'lastUpdate' | 'more' | 'forName' | 'another'
  | 'expected' | 'serviceDate' | 'steps' | 'documents' | 'signIn' | 'open' | 'success' | 'failed' | 'cancelled', string>;

export default function TrackForm({ initialNumber, lang, labels }: { initialNumber: string; lang: 'te' | 'en'; labels: L }) {
  const [s, act, busy] = useActionState(track, { result: null, error: null, number: initialNumber } as TrackState);
  const r = s.result;
  const pick = (en: string | null | undefined, te: string | null | undefined) => (lang === 'te' ? te || en : en || te) || '';
  if (r) return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold">{pick(r.service, r.service_te) || pick(r.dept, r.dept_te)}</h2>
          <Badge tone={outcomeTone(r.outcome)} dot>{pick(r.step_label, r.step_label_te) || labels[r.outcome as 'open']}</Badge>
        </div>
        <p className="m-0 mt-1 text-sm text-muted"><span className="num">{r.number}</span> · {labels.forName.replace('{name}', r.name)}</p>
      </div>
      <section aria-label={labels.steps}><StepProgress steps={r.steps} lang={lang} failed={r.outcome === 'failed' || r.outcome === 'cancelled'} /></section>
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {r.service_date && <><dt className="text-muted">{labels.serviceDate}</dt><dd className="m-0">{fmtDate(r.service_date)}</dd></>}
        {r.expected_date && r.outcome === 'open' && <><dt className="text-muted">{labels.expected}</dt><dd className="m-0">{fmtDate(r.expected_date)}</dd></>}
        <dt className="text-muted">{labels.lastUpdate}</dt><dd className="m-0">{fmtDateTime(r.updated_at)}</dd>
        {r.docs_pending.length > 0 && r.outcome === 'open' && <><dt className="text-muted">{labels.documents}</dt><dd className="m-0">{r.docs_pending.join(', ')}</dd></>}
      </dl>
      <p className="m-0 rounded-md bg-subtle p-3 text-sm">{labels.more} <Link href="/portal/login">{labels.signIn}</Link></p>
      <form action={act}><input type="hidden" name="number" value="" /><Button type="submit" variant="link" className="px-0">{labels.another}</Button></form>
    </div>
  );
  return (
    <form action={act} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5"><span className="text-sm font-medium text-ink-2">{labels.number}</span>
        <Input name="number" required defaultValue={s.number} autoCapitalize="characters" spellCheck={false} className="num uppercase" placeholder="AGS-TTD-151226-0001" />
        <span className="text-xs text-muted">{labels.numberHint}</span></label>
      <label className="flex flex-col gap-1.5"><span className="text-sm font-medium text-ink-2">{labels.mobile}</span>
        <Input name="last4" required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" className="num max-w-32 tracking-[0.3em]" /></label>
      {s.error && <p className="m-0 text-sm text-danger" role="alert">{labels[s.error]}</p>}
      <Button type="submit" variant="primary" disabled={busy}>{busy ? labels.checking : labels.submit}</Button>
    </form>
  );
}
