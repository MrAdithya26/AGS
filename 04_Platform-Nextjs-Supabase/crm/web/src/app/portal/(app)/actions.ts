'use server';
// Every customer action calls one database function (portal_*), which checks the signed-in customer itself.
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { getT } from '@/lib/i18n/server';
import { errText } from '@/lib/portal';

const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const back = (path: string, err?: string | null, done?: string): never =>
  redirect(path + (err ? `${path.includes('?') ? '&' : '?'}error=${encodeURIComponent(err)}` : done ? `${path.includes('?') ? '&' : '?'}done=${encodeURIComponent(done)}` : ''));

export async function saveProfile(f: FormData) {
  const sb = await supabaseServer();
  const { error } = await sb.rpc('portal_save_profile', { p: {
    name: s(f, 'name'), name_te: s(f, 'name_te'), mobile: s(f, 'mobile'), gender: s(f, 'gender'), dob: s(f, 'dob'),
    address: s(f, 'address'), city: s(f, 'city'), district: s(f, 'district'), pincode: s(f, 'pincode'),
    preferred_lang: s(f, 'preferred_lang') || 'te',
    consent_whatsapp: f.get('consent_whatsapp') === 'on', consent_sms: f.get('consent_sms') === 'on', consent_calls: f.get('consent_calls') === 'on',
  } });
  if (error) back('/portal/profile', errText(error));
  revalidatePath('/portal', 'layout');
  back(f.get('first') ? '/portal' : '/portal/profile?saved=1');
}

export async function newRequest(f: FormData) {
  const sb = await supabaseServer();
  const people = f.getAll('people').map(String).filter(Boolean);
  const { data, error } = await sb.rpc('portal_new_request', {
    p_service: s(f, 'service'), p_people: people, p_wanted: s(f, 'wanted') || null, p_note: s(f, 'note') || null });
  if (error || !data) back('/portal/new', errText(error));
  const { t } = await getT('te');
  revalidatePath('/portal');
  back(`/portal/r/${encodeURIComponent(String(data))}`, null, t('new.done', { number: String(data) }));
}

/** The browser has already put the file in the customer's own private folder; this records it. */
export async function addFile(input: { path: string; kind: string; number: string | null; consent: boolean }): Promise<string | null> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc('portal_add_file', { p_path: input.path, p_kind: input.kind, p_job_number: input.number || null, p_consent: input.consent });
  if (error) { await sb.storage.from('crm-files').remove([input.path]).catch(() => null); return errText(error); }
  revalidatePath('/portal', 'layout');
  return null;
}

export async function addFamily(f: FormData) {
  const sb = await supabaseServer();
  const { error } = await sb.rpc('portal_add_family_member', { p: {
    name: s(f, 'name'), name_te: s(f, 'name_te'), relation: s(f, 'relation'), gender: s(f, 'gender'), dob: s(f, 'dob') } });
  revalidatePath('/portal/family');
  back(error ? '/portal/family' : '/portal/family?saved=1', error ? errText(error) : null);
}

export async function removeFamily(f: FormData) {
  const sb = await supabaseServer();
  const { error } = await sb.rpc('portal_remove_family_member', { p_id: s(f, 'id') });
  revalidatePath('/portal/family');
  back(error ? '/portal/family' : '/portal/family?saved=1', error ? errText(error) : null);
}

export async function dataRequest(f: FormData) {
  const sb = await supabaseServer();
  const { error } = await sb.rpc('portal_data_request', { p_kind: s(f, 'kind'), p_note: s(f, 'note') || null });
  const { t } = await getT('te');
  back('/portal/profile', error ? errText(error) : null, t('priv.sent'));
}
