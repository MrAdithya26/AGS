import 'server-only';
import { cache } from 'react';
import { supabaseServer } from '@/lib/supabase/server';
import { getT } from '@/lib/i18n/server';
import type { Key } from '@/lib/i18n/dict';

export type PortalCustomer = {
  id: string; code: string; name: string; name_te: string | null; mobile: string | null; email: string | null; gender: string | null; dob: string | null;
  address: string | null; city: string | null; district: string | null; pincode: string | null; preferred_lang: 'te' | 'en';
  consent_whatsapp: boolean; consent_sms: boolean; consent_calls: boolean; consent_at: string | null;
};
export type PortalMe = { email: string; customer: PortalCustomer | null } | null;
export type Step = { key: string; label: string; label_te: string; state: 'done' | 'current' | 'todo' };

/** The signed-in customer (once per request). `me` is null for staff logins. Every query runs as the customer. */
export const portal = cache(async () => {
  const sb = await supabaseServer();
  const [{ data: { user } }, { lang, t }] = await Promise.all([sb.auth.getUser(), getT('te')]);
  const me = user ? ((await sb.rpc('portal_me')).data as PortalMe) : null;
  /** Telugu or English text from a row with both. */
  const pick = (en: string | null | undefined, te: string | null | undefined) => (lang === 'te' ? te || en : en || te) || '';
  return { sb, user, me, lang, t, pick };
});

export type T = (key: Key, vars?: Record<string, string | number>) => string;

/** Database messages are short English sentences written for customers; they are shown as they are. */
export const errText = (e: { message?: string } | null | undefined) => e?.message || 'Error';
