import { Trash2 } from 'lucide-react';
import { portal } from '@/lib/portal';
import { fmtDate } from '@/lib/format';
import { addFamily, removeFamily } from '../actions';
import { Card, EmptyState } from '@/components/ui/surface';
import { Field, Input, Select } from '@/components/ui/field';
import { ConfirmSubmit } from '@/components/ui/dialog';
import SubmitButton from '@/components/SubmitButton';

export const metadata = { title: 'Family' };

type M = { id: string; name: string; name_te: string | null; relation: string | null; gender: string | null; dob: string | null };

export default async function Family() {
  const { sb, t, pick } = await portal();
  const { data } = await sb.rpc('portal_family');
  const members = (data ?? []) as M[];
  return (<>
    <h1 className="m-0 text-xl font-semibold">{t('fam.title')}</h1>
    <p className="mt-1 mb-4 text-sm text-muted">{t('fam.hint')}</p>
    <div className="grid gap-4 md:grid-cols-2">
      <Card flush>
        {!members.length ? <EmptyState title={t('fam.empty')} /> : (
          <ul className="m-0 list-none divide-y divide-line p-0">
            {members.map(m => <li key={m.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="font-medium">{pick(m.name, m.name_te)}</div>
                <div className="text-xs text-muted">{[m.relation, m.dob ? fmtDate(m.dob) : null].filter(Boolean).join(' · ')}</div>
              </div>
              <form action={removeFamily}>
                <input type="hidden" name="id" value={m.id} />
                <ConfirmSubmit className="btn sm" title={t('fam.remove')} description={t('fam.removeConfirm', { name: m.name })} confirmLabel={t('fam.remove')} cancelLabel={t('action.cancel')} danger>
                  <Trash2 className="size-4" aria-hidden /><span className="sr-only">{t('fam.remove')} {m.name}</span>
                </ConfirmSubmit>
              </form>
            </li>)}
          </ul>
        )}
      </Card>
      <Card title={t('fam.add')}>
        <form action={addFamily} className="flex flex-col gap-3">
          <Field label={t('fam.name')} required><Input name="name" required minLength={2} maxLength={100} autoComplete="off" /></Field>
          <Field label={t('fam.nameTe')}><Input name="name_te" lang="te" maxLength={100} /></Field>
          <Field label={t('fam.relation')} hint={t('fam.relationHint')}><Input name="relation" maxLength={40} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('fam.gender')}><Select name="gender" defaultValue=""><option value="">—</option><option value="Male">{t('gender.male')}</option><option value="Female">{t('gender.female')}</option><option value="Transgender">{t('gender.other')}</option></Select></Field>
            <Field label={t('fam.dob')}><Input type="date" name="dob" /></Field>
          </div>
          <SubmitButton className="btn primary self-start" busy="…">{t('fam.add')}</SubmitButton>
        </form>
      </Card>
    </div>
  </>);
}
