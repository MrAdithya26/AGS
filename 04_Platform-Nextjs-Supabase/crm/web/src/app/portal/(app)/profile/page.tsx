import { portal } from '@/lib/portal';
import { saveProfile, dataRequest } from '../actions';
import { Card } from '@/components/ui/surface';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { ConfirmSubmit } from '@/components/ui/dialog';
import SubmitButton from '@/components/SubmitButton';

export const metadata = { title: 'Profile' };

export default async function Profile() {
  const { me, t } = await portal();
  if (!me) return null;
  const c = me.customer; const first = !c;
  return (<>
    <h1 className="m-0 text-xl font-semibold">{t('prof.title')}</h1>
    <p className="mt-1 mb-4 text-sm text-muted">{first ? t('prof.first') : <>{t('prof.signedInAs', { email: me.email })} · {t('prof.customerNo')} <span className="num">{c.code}</span></>}</p>
    <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
      <Card>
        <form action={saveProfile} className="flex flex-col gap-3">
          {first && <input type="hidden" name="first" value="1" />}
          {first ? <>
            <Field label={t('prof.name')} required><Input name="name" required minLength={2} maxLength={100} autoComplete="name" /></Field>
            <Field label={t('prof.mobile')} hint={t('prof.mobileHint')} required>
              <Input name="mobile" required inputMode="numeric" autoComplete="tel-national" pattern="[6-9][0-9]{9}" maxLength={10} className="num max-w-48" />
            </Field>
          </> : <>
            <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <span className="text-muted">{t('prof.name')}</span><span className="font-medium">{c.name}</span>
              <span className="text-muted">{t('prof.mobile')}</span><span className="num">{c.mobile}</span>
            </div>
            <p className="m-0 text-xs text-muted">{t('prof.locked')}</p>
          </>}
          <Field label={t('prof.nameTe')}><Input name="name_te" lang="te" maxLength={100} defaultValue={c?.name_te ?? ''} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('fam.gender')}><Select name="gender" defaultValue={c?.gender ?? ''}><option value="">—</option><option value="Male">{t('gender.male')}</option><option value="Female">{t('gender.female')}</option><option value="Transgender">{t('gender.other')}</option></Select></Field>
            <Field label={t('fam.dob')}><Input type="date" name="dob" defaultValue={c?.dob ?? ''} /></Field>
          </div>
          <Field label={t('prof.address')}><Input name="address" maxLength={200} autoComplete="street-address" defaultValue={c?.address ?? ''} /></Field>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label={t('prof.city')}><Input name="city" maxLength={60} defaultValue={c?.city ?? ''} /></Field>
            <Field label={t('prof.district')}><Input name="district" maxLength={60} defaultValue={c?.district ?? ''} /></Field>
            <Field label={t('prof.pincode')}><Input name="pincode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} className="num" autoComplete="postal-code" defaultValue={c?.pincode ?? ''} /></Field>
          </div>
          <Field label={t('prof.lang')}>
            <Select name="preferred_lang" defaultValue={c?.preferred_lang ?? 'te'} className="max-w-48"><option value="te">తెలుగు</option><option value="en">English</option></Select>
          </Field>
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-1.5 text-sm font-medium text-ink-2">{t('prof.consent')}</legend>
            {(['whatsapp', 'sms', 'calls'] as const).map(k =>
              <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name={`consent_${k}`} defaultChecked={c?.[`consent_${k}`] ?? false} className="size-4" />{t(`prof.${k}`)}</label>)}
          </fieldset>
          <SubmitButton className="btn primary self-start" busy="…">{t('action.save')}</SubmitButton>
        </form>
      </Card>

      {!first && <Card title={t('priv.title')}>
        <p className="mt-0 text-sm text-muted">{t('priv.hint')}</p>
        <form action={dataRequest} className="flex flex-col gap-3">
          <Field label={t('priv.note')}><Textarea name="note" maxLength={300} rows={2} /></Field>
          <div className="flex flex-wrap gap-2">
            <button className="btn sm" name="kind" value="copy">{t('priv.copy')}</button>
            <button className="btn sm" name="kind" value="correct">{t('priv.correct')}</button>
          </div>
        </form>
        <form action={dataRequest} className="mt-2">
          <input type="hidden" name="kind" value="delete" />
          <ConfirmSubmit className="btn sm danger" title={t('priv.delete')} description={t('priv.deleteConfirm')} confirmLabel={t('priv.delete')} cancelLabel={t('action.cancel')} danger>
            {t('priv.delete')}
          </ConfirmSubmit>
        </form>
      </Card>}
    </div>
  </>);
}
