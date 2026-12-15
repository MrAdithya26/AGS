'use client';
// Customer document upload. The file goes from the phone straight to the private storage folder of this customer
// (no size limits of our server in between), then the server records it. Consent is required for every file.
import { useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { supabaseBrowser } from '@/lib/supabase/client';
import { addFile } from '@/app/portal/(app)/actions';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';

const TYPES: Record<string, string> = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };
const MAX = 10 * 1024 * 1024;

type Labels = Record<'kind' | 'kindHint' | 'forRequest' | 'noRequest' | 'file' | 'consent' | 'aadhaarTip' | 'send' | 'sending' | 'done' | 'tooBig' | 'badType' | 'needConsent', string>;

export default function DocUpload({ customerId, requests, fixedRequest, kinds = [], labels }: {
  customerId: string; requests: { number: string; label: string }[]; fixedRequest?: string; kinds?: string[]; labels: Labels;
}) {
  const id = useId(); const router = useRouter(); const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null);
    const f = new FormData(e.currentTarget);
    const file = f.get('file') as File | null; const kind = String(f.get('kind') || '').trim();
    const number = fixedRequest || String(f.get('number') || '') || null;
    if (!file || !file.size) return;
    if (!TYPES[file.type]) return setErr(labels.badType);
    if (file.size > MAX) return setErr(labels.tooBig);
    if (f.get('consent') !== 'on') return setErr(labels.needConsent);
    setBusy(true);
    try {
      const path = `portal/${customerId}/${crypto.randomUUID()}.${TYPES[file.type]}`;
      const { error } = await supabaseBrowser().storage.from('crm-files').upload(path, file, { contentType: file.type, upsert: false });
      if (error) { setErr(error.message); return; }
      const msg = await addFile({ path, kind, number, consent: true });
      if (msg) { setErr(msg); return; }
      toast.success(labels.done); form.current?.reset(); router.refresh();
    } finally { setBusy(false); }
  }

  return (
    <form ref={form} onSubmit={submit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5"><span className="text-sm font-medium text-ink-2">{labels.kind}</span>
        <Input name="kind" required list={`${id}-kinds`} placeholder={labels.kindHint} maxLength={80} defaultValue={kinds.length === 1 ? kinds[0] : undefined} />
        <datalist id={`${id}-kinds`}>{kinds.map(k => <option key={k} value={k} />)}</datalist>
      </label>
      {!fixedRequest && requests.length > 0 && <label className="flex flex-col gap-1.5"><span className="text-sm font-medium text-ink-2">{labels.forRequest}</span>
        <Select name="number" defaultValue=""><option value="">{labels.noRequest}</option>{requests.map(r => <option key={r.number} value={r.number}>{r.label}</option>)}</Select>
      </label>}
      <label className="flex flex-col gap-1.5"><span className="text-sm font-medium text-ink-2">{labels.file}</span>
        <input name="file" type="file" required accept="application/pdf,image/jpeg,image/png"
          className="text-sm file:mr-3 file:rounded-md file:border file:border-line-strong file:bg-surface file:px-3 file:py-1.5 file:text-sm" />
      </label>
      <p className="m-0 text-xs text-muted">{labels.aadhaarTip}</p>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1 size-4 shrink-0" /><span>{labels.consent}</span></label>
      {err && <p className="m-0 text-sm text-danger" role="alert">{err}</p>}
      <Button type="submit" variant="primary" disabled={busy}>{busy ? labels.sending : labels.send}</Button>
    </form>
  );
}
