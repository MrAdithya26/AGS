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

/** Is Google turned on in Supabase? (public settings; checked so customers never land on a raw error page) */
async function googleEnabled() {
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! }, next: { revalidate: 300 } });
    return r.ok ? Boolean((await r.json())?.external?.google) : true;   // unsure → try anyway
  } catch { return true; }
}

export async function googleSignIn() {
  if (!(await googleEnabled())) redirect('/portal/login?error=google');
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${await siteUrl()}/auth/callback?next=/portal` } });
  if (error || !data.url) redirect('/portal/login?error=google');
  redirect(data.url);
}
