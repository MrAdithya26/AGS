import { getT } from '@/lib/i18n/server';
import { setLanguage } from '@/lib/i18n/actions';
import LoginForm from './LoginForm';

export const metadata = { title: 'Sign in' };

export default async function LoginPage() {
  const { lang, t } = await getT();
  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-4 py-10">
      <div className="w-full max-w-[380px]">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-navy text-xs font-bold tracking-wide text-white">AGS</span>
          <div className="leading-tight">
            <div className="text-md font-semibold text-ink">{t('app.name')}</div>
            <div className="text-sm text-muted">{t('app.org')}</div>
          </div>
          <form action={setLanguage} className="ml-auto">
            <input type="hidden" name="lang" value={lang === 'te' ? 'en' : 'te'} />
            <button className="btn sm" lang={lang === 'te' ? 'en' : 'te'}>{t('lang.switch')}</button>
          </form>
        </div>
        <div className="rounded-lg border border-line bg-surface p-6 shadow-xs">
          <h1 className="m-0 text-lg font-semibold">{t('login.title')}</h1>
          <p className="mt-1 mb-5 text-sm text-muted">{t('login.subtitle')}</p>
          <LoginForm labels={{ email: t('login.email'), password: t('login.password'), submit: t('login.submit'), busy: t('login.busy') }} />
        </div>
        <p className="mt-4 text-xs text-muted">{t('login.note')}</p>
        <p className="mt-1 text-xs text-muted">{t('app.disclaimer')}</p>
      </div>
    </main>
  );
}
