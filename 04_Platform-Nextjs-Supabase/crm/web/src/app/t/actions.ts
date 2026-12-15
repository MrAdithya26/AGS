'use server';
import { supabaseServer } from '@/lib/supabase/server';
import type { StepItem } from '@/components/portal/StepProgress';

export type Tracked = {
  number: string; dept: string; dept_te: string; service: string | null; service_te: string | null; name: string;
  step_label: string | null; step_label_te: string | null; outcome: string; steps: StepItem[];
  created_at: string; updated_at: string; expected_date: string | null; service_date: string | null; docs_pending: string[];
};
export type TrackState = { result: Tracked | null; error: 'nomatch' | 'locked' | null; number: string };

/** Number + last 4 digits of the customer's mobile. Five wrong tries lock that number for 15 minutes (in the database). */
export async function track(_: TrackState, form: FormData): Promise<TrackState> {
  const number = String(form.get('number') || '').trim().toUpperCase();
  const last4 = String(form.get('last4') || '').replace(/\D/g, '');
  if (!number && !last4) return { result: null, error: null, number: '' };   // "track another"
  if (!number || last4.length !== 4) return { result: null, error: 'nomatch', number };
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc('track_request', { p_number: number, p_mobile_last4: last4 });
  if (error) return { result: null, error: /too many/i.test(error.message) ? 'locked' : 'nomatch', number };
  return data ? { result: data as Tracked, error: null, number } : { result: null, error: 'nomatch', number };
}
