'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { currentStaff } from '@/lib/supabase/server';

/** Owner / manager: delete customer uploads whose delete date has passed (30 days after the request finished). */
export async function deleteDueFiles() {
  const { sb, staff } = await currentStaff();
  if (!staff || !['owner', 'manager'].includes(staff.role)) redirect('/?error=' + encodeURIComponent('Only the owner or a manager can do this.'));
  const { data } = await sb.rpc('files_due');
  const due = (data ?? []) as { id: string; storage_path: string }[];
  if (!due.length) redirect('/');
  const { error } = await sb.storage.from('crm-files').remove(due.map(d => d.storage_path));
  if (error) redirect('/?error=' + encodeURIComponent(error.message));
  const { data: n, error: e2 } = await sb.rpc('files_deleted', { p_ids: due.map(d => d.id) });
  revalidatePath('/');
  redirect(e2 ? '/?error=' + encodeURIComponent(e2.message) : `/?done=${encodeURIComponent(`${n} customer files deleted.`)}`);
}
