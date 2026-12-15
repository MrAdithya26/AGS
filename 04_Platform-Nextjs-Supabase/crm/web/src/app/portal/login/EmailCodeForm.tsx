'use client';
import { useActionState } from 'react';
import { emailCode, type OtpState } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';

type L = Record<'email' | 'sendCode' | 'sending' | 'codeSent' | 'code' | 'verify' | 'otherEmail' | 'badEmail' | 'failed' | 'wrongCode', string>;

export default function EmailCodeForm({ labels }: { labels: L }) {
  const [s, act, busy] = useActionState(emailCode, { step: 'email', email: '', error: null } as OtpState);
  const err = s.error ? labels[s.error] : null;
  if (s.step === 'code') return (
    <form action={act} className="flex flex-col gap-3">
      <input type="hidden" name="email" value={s.email} />
      <p className="m-0 text-sm text-ink-2" role="status">{labels.codeSent.replace('{email}', s.email)}</p>
      <label className="flex flex-col gap-1.5"><span className="text-sm font-medium text-ink-2">{labels.code}</span>
        <Input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,8}" maxLength={8} required autoFocus className="num text-lg tracking-[0.3em]" aria-invalid={!!err} /></label>
      {err && <p className="m-0 text-sm text-danger" role="alert">{err}</p>}
      <Button type="submit" name="intent" value="verify" disabled={busy}>{busy ? labels.sending : labels.verify}</Button>
      <Button type="submit" name="intent" value="reset" variant="link" formNoValidate>{labels.otherEmail}</Button>
    </form>
  );
  return (
    <form action={act} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5"><span className="text-sm font-medium text-ink-2">{labels.email}</span>
        <Input name="email" type="email" autoComplete="email" inputMode="email" required defaultValue={s.email} aria-invalid={!!err} /></label>
      {err && <p className="m-0 text-sm text-danger" role="alert">{err}</p>}
      <Button type="submit" name="intent" value="send" variant="secondary" disabled={busy}>{busy ? labels.sending : labels.sendCode}</Button>
    </form>
  );
}
