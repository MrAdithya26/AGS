'use server';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { siteUrl } from '@/lib/site';

export type OtpState = { step: 'email' | 'code'; email: string; error: 'badEmail' | 'failed' | 'wrongCode' | null };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Step 1 sends a 6-digit code by email (creates the customer login the first time); step 2 checks the code. */
export async function emailCode(prev: OtpState, form: FormData): Promise<OtpState> {
  const intent = String(form.get('intent') || 'send');
  const email = String(form.get('email') || prev.email || '').trim().toLowerCase();
  if (intent === 'reset') return { step: 'email', email: '', error: null };
  if (!EMAIL.test(email)) return { step: 'email', email, error: 'badEmail' };
  const sb = await supabaseServer();
  if (intent === 'send') {
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    return error ? { step: 'email', email, error: 'failed' } : { step: 'code', email, error: null };
  }
  const token = String(form.get('code') || '').replace(/\D/g, '');
  const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
  if (error) return { step: 'code', email, error: 'wrongCode' };
  redirect('/portal');
}

export async function googleSignIn() {
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${await siteUrl()}/auth/callback?next=/portal` } });
  if (error || !data.url) redirect('/portal/login?error=google');
  redirect(data.url);
}
