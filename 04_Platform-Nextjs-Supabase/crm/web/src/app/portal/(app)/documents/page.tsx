import { portal } from '@/lib/portal';
import { fmtDate } from '@/lib/format';
import { Card, EmptyState } from '@/components/ui/surface';
import DocUpload from '@/components/portal/DocUpload';

export const metadata = { title: 'Documents' };

type F = { id: string; kind: string; storage_path: string; job_number: string | null; created_at: string; delete_after: string | null };
type R = { number: string; service: string | null; service_te: string | null; dept: string; dept_te: string; outcome: string };

export default async function Documents() {
  const { sb, me, t, pick } = await portal();
  const [{ data: f }, { data: r }] = await Promise.all([sb.rpc('portal_files'), sb.rpc('portal_requests')]);
  const files = (f ?? []) as F[]; const open = ((r ?? []) as R[]).filter(x => x.outcome === 'open');
  // Short-lived private links (5 minutes); the storage rules allow only this customer's own folder.
  const signed = files.length ? (await sb.storage.from('crm-files').createSignedUrls(files.map(x => x.storage_path), 300)).data ?? [] : [];
  const link = (p: string) => signed.find(s => s.path === p)?.signedUrl ?? undefined;
  return (<>
    <h1 className="m-0 mb-4 text-xl font-semibold">{t('docs.title')}</h1>
    <div className="grid gap-4 md:grid-cols-2">
      <Card title={t('docs.upload')}>
        <DocUpload customerId={me!.customer!.id} requests={open.map(x => ({ number: x.number, label: `${x.number} · ${pick(x.service, x.service_te) || pick(x.dept, x.dept_te)}` }))}
          labels={{ kind: t('docs.kind'), kindHint: t('docs.kindHint'), forRequest: t('docs.forRequest'), noRequest: t('docs.noRequest'), file: t('docs.file'),
            consent: t('docs.consent'), aadhaarTip: t('docs.aadhaarTip'), send: t('docs.send'), sending: t('docs.sending'), done: t('docs.done'),
            tooBig: t('docs.tooBig'), badType: t('docs.badType'), needConsent: t('docs.needConsent') }} />
      </Card>
      <Card title={t('docs.title')} flush>
        {!files.length ? <EmptyState title={t('docs.empty')} /> : (
          <ul className="m-0 list-none divide-y divide-line p-0">
            {files.map(x => <li key={x.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="font-medium">{x.kind}</div>
                <div className="text-xs text-muted">
                  {fmtDate(x.created_at)}{x.job_number ? <> · <span className="num">{x.job_number}</span></> : null}
                  {' · '}{x.delete_after ? t('docs.deleteOn', { date: fmtDate(x.delete_after) }) : t('docs.keep')}
                </div>
              </div>
              {link(x.storage_path) && <a className="btn sm" href={link(x.storage_path)} target="_blank" rel="noreferrer">{t('docs.open')}</a>}
            </li>)}
          </ul>
        )}
      </Card>
    </div>
  </>);
}
