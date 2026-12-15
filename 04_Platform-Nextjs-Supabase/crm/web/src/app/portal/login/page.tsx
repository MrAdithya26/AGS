import Link from 'next/link';
import { getT } from '@/lib/i18n/server';
import { setLanguage } from '@/lib/i18n/actions';
import { Button } from '@/components/ui/button';
import EmailCodeForm from './EmailCodeForm';
import { googleSignIn } from './actions';

export const metadata = { title: 'Sign in' };

export default async function PortalLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ lang, t }, sp] = await Promise.all([getT('te'), searchParams]);
  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-4 py-10" lang={lang}>
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-navy text-xs font-bold tracking-wide text-white">AGS</span>
          <div className="leading-tight">
            <div className="text-md font-semibold text-ink">{t('portal.title')}</div>
            <div className="text-sm text-muted">{t('app.org')}</div>
          </div>
          <form action={setLanguage} className="ml-auto">
            <input type="hidden" name="lang" value={lang === 'te' ? 'en' : 'te'} />
            <button className="btn sm" lang={lang === 'te' ? 'en' : 'te'}>{t('lang.switch')}</button>
          </form>
        </div>
        <div className="rounded-lg border border-line bg-surface p-6 shadow-xs">
          <h1 className="m-0 text-lg font-semibold">{t('plogin.title')}</h1>
          <p className="mt-1 mb-5 text-sm text-muted">{t('plogin.sub')}</p>
          {sp.error === 'google' && <p className="mb-3 text-sm text-danger" role="alert">{t('plogin.googleFailed')}</p>}
          <form action={googleSignIn}><Button type="submit" variant="primary" className="w-full" size="lg">{t('plogin.google')}</Button></form>
          <div className="my-4 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" />{t('plogin.or')}<span className="h-px flex-1 bg-line" /></div>
          <EmailCodeForm labels={{
            email: t('plogin.email'), sendCode: t('plogin.sendCode'), sending: t('plogin.sending'), codeSent: t('plogin.codeSent'), code: t('plogin.code'),
            verify: t('plogin.verify'), otherEmail: t('plogin.otherEmail'), badEmail: t('plogin.badEmail'), failed: t('plogin.failed'), wrongCode: t('plogin.wrongCode'),
          }} />
        </div>
        <div className="mt-4 flex flex-col gap-1 text-sm">
          <Link href="/t">{t('plogin.track')}</Link>
          <Link href="/login" className="text-muted">{t('plogin.staff')}</Link>
        </div>
        <p className="mt-4 text-xs text-muted">{t('app.disclaimer')}</p>
      </div>
    </main>
  );
}
