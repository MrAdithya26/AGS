'use client';
import { useActionState } from 'react';
import { signIn } from './actions';
import { Field, Input } from '@/components/ui/field';
import { Button } from '@/components/ui/button';

export default function LoginForm({ labels }: { labels: { email: string; password: string; submit: string; busy: string } }) {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label={labels.email}><Input name="email" type="email" autoComplete="username" required autoFocus /></Field>
      <Field label={labels.password}><Input name="password" type="password" autoComplete="current-password" required /></Field>
      {error && <div className="err" role="alert">{error}</div>}
      <Button variant="primary" size="lg" disabled={pending} className="w-full">{pending ? labels.busy : labels.submit}</Button>
    </form>
  );
}
