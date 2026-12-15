import Link from 'next/link';
import { portal } from '@/lib/portal';
import { inr, istDay } from '@/lib/format';
import { newRequest } from '../actions';
import { Card, EmptyState } from '@/components/ui/surface';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import SubmitButton from '@/components/SubmitButton';

export const metadata = { title: 'New request' };

type Svc = { id: string; dept_code: string; dept: string; dept_te: string; name: string; name_te: string; govt_fee: number; service_charge: number; pricing_unit: string; docs_required: string[] };
type Member = { id: string; name: string; name_te: string | null; relation: string | null };

export default async function NewRequest({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [{ sb, t, pick }, sp] = await Promise.all([portal(), searchParams]);
  const [{ data: svc }, { data: fam }] = await Promise.all([sb.rpc('portal_services'), sb.rpc('portal_family')]);
  const services = (svc ?? []) as Svc[]; const family = (fam ?? []) as Member[];
  const depts = [...new Map(services.map(s => [s.dept_code, pick(s.dept, s.dept_te)])).entries()];
  const price = (s: Svc) => `${inr(s.govt_fee + s.service_charge)}${s.pricing_unit === 'person' ? ` ${t('new.perPerson')}` : ''}`;

  if (!services.length) return <Card><EmptyState title={t('new.noServices')} /></Card>;
  return (<>
    <h1 className="m-0 mb-4 text-xl font-semibold">{t('new.title')}</h1>
    <Card>
      <form action={newRequest} className="flex flex-col gap-4">
        <Field label={t('new.service')} required>
          <Select name="service" required defaultValue={sp.service ?? ''}>
            <option value="" disabled>{t('new.choose')}</option>
            {depts.map(([code, label]) => <optgroup key={code} label={label}>
              {services.filter(s => s.dept_code === code).map(s => <option key={s.id} value={s.id}>{pick(s.name, s.name_te)} · {price(s)}</option>)}
            </optgroup>)}
          </Select>
        </Field>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1.5 text-sm font-medium text-ink-2">{t('new.for')}</legend>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked disabled className="size-4" /> {t('new.me')}</label>
          {family.map(m => <label key={m.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="people" value={m.id} className="size-4" /> {pick(m.name, m.name_te)}{m.relation ? ` (${m.relation})` : ''}</label>)}
          {!family.length && <p className="m-0 text-xs text-muted">{t('new.addFamily')} <Link href="/portal/family">{t('portal.nav.family')}</Link></p>}
        </fieldset>
        <Field label={t('new.wanted')}><Input type="date" name="wanted" min={istDay()} className="max-w-56" /></Field>
        <Field label={t('new.note')}><Textarea name="note" maxLength={1000} rows={3} /></Field>
        <p className="m-0 text-xs text-muted">{t('req.priceNote')}</p>
        <SubmitButton className="btn primary self-start" busy={t('new.sending')}>{t('new.submit')}</SubmitButton>
      </form>
    </Card>
  </>);
}
