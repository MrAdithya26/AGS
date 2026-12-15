'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { currentStaff } from '@/lib/supabase/server';

const ROLES = ['owner', 'manager', 'counter', 'agent', 'accountant', 'viewer'] as const;

export async function updateStaff(form: FormData) {
  const { sb, staff } = await currentStaff();
  if (staff?.role !== 'owner') throw new Error('Only the owner can change staff.');
  const id = String(form.get('id'));
  const role = String(form.get('role')) as typeof ROLES[number];
  if (!ROLES.includes(role)) throw new Error('Unknown role');
  const { error } = await sb.from('staff').update({ role, active: form.get('active') === 'on', name: String(form.get('name') || '').trim() || undefined }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/staff');
}

/** Owner adds a staff member by email. They become staff when they sign in (or straight away if they already have a login). */
export async function inviteStaff(form: FormData) {
  const { sb, staff } = await currentStaff();
  if (staff?.role !== 'owner') redirect('/staff?error=' + encodeURIComponent('Only the owner can add staff.'));
  const role = String(form.get('role')) as typeof ROLES[number];
  if (!ROLES.includes(role) || role === 'owner') redirect('/staff?error=' + encodeURIComponent('Choose a role.'));
  const { data, error } = await sb.rpc('invite_staff', { p_email: String(form.get('email') || ''), p_role: role, p_name: String(form.get('name') || '') });
  revalidatePath('/staff');
  if (error) redirect('/staff?error=' + encodeURIComponent(error.message));
  redirect('/staff?done=' + encodeURIComponent(data === 'added' ? 'Added. They can use the staff workspace now.' : 'Invited. They become staff the first time they sign in with this email.'));
}

export async function cancelInvite(form: FormData) {
  const { sb, staff } = await currentStaff();
  if (staff?.role !== 'owner') return;
  await sb.from('staff_invites').delete().eq('email', String(form.get('email'))).is('used_at', null);
  revalidatePath('/staff');
}
