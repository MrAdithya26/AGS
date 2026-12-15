import Link from 'next/link';
import { getT } from '@/lib/i18n/server';
import { setLanguage } from '@/lib/i18n/actions';
import TrackForm from './TrackForm';

/** Public tracking page: /t or /t/AGS-TTD-151226-0001. No login; the last 4 digits of the mobile number prove it is yours. */
export async function TrackPage({ number = '' }: { number?: string }) {
  const { lang, t } = await getT('te');
  return (
    <main className="grid min-h-dvh place-items-start bg-bg px-4 py-8 sm:place-items-center" lang={lang}>
      <div className="mx-auto w-full max-w-[440px]">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-navy text-xs font-bold tracking-wide text-white">AGS</span>
          <div className="leading-tight">
            <div className="text-md font-semibold text-ink">{t('trk.title')}</div>
            <div className="text-sm text-muted">{t('app.org')}</div>
          </div>
          <form action={setLanguage} className="ml-auto">
            <input type="hidden" name="lang" value={lang === 'te' ? 'en' : 'te'} />
            <button className="btn sm" lang={lang === 'te' ? 'en' : 'te'}>{t('lang.switch')}</button>
          </form>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5 shadow-xs">
          <TrackForm initialNumber={number.toUpperCase()} lang={lang} labels={{
            number: t('trk.number'), numberHint: t('trk.numberHint'), mobile: t('trk.mobile'), submit: t('trk.submit'), checking: t('trk.checking'),
            nomatch: t('trk.nomatch'), locked: t('trk.locked'),
            lastUpdate: t('trk.lastUpdate'), more: t('trk.more'), forName: t('trk.forName'), another: t('trk.another'),
            expected: t('req.expected'), serviceDate: t('req.serviceDate'), steps: t('req.steps'), documents: t('req.documents'), signIn: t('plogin.verify'),
            open: t('outcome.open'), success: t('outcome.success'), failed: t('outcome.failed'), cancelled: t('outcome.cancelled'),
          }} />
        </div>
        <p className="mt-4 text-sm"><Link href="/portal/login">{t('portal.title')}</Link></p>
        <p className="mt-2 text-xs text-muted">{t('app.disclaimer')}</p>
      </div>
    </main>
  );
}
