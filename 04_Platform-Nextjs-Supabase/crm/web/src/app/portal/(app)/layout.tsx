import { Suspense } from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { portal } from '@/lib/portal';
import { setLanguage } from '@/lib/i18n/actions';
import { Flash } from '@/components/ui/flash';
import { PortalNav } from '@/components/portal/PortalNav';

export const dynamic = 'force-dynamic';

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const [{ user, me, lang, t }, h] = await Promise.all([portal(), headers()]);
  if (!user) redirect('/portal/login');
  const path = h.get('x-ags-path') || '/portal';
  // Customers fill in their profile once before anything else.
  if (me && !me.customer && path !== '/portal/profile') redirect('/portal/profile');

  const items = [
    { href: '/portal', label: t('portal.nav.requests'), icon: 'list' },
    { href: '/portal/new', label: t('portal.nav.new'), icon: 'plus' },
    { href: '/portal/documents', label: t('portal.nav.documents'), icon: 'file' },
    { href: '/portal/family', label: t('portal.nav.family'), icon: 'users' },
    { href: '/portal/profile', label: t('portal.nav.profile'), icon: 'user' },
  ] as const;

  return (
    <div className="min-h-dvh bg-bg" lang={lang}>
      <header className="sticky top-0 z-20 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
          <Link href="/portal" className="flex items-center gap-2.5 text-ink no-underline">
            <span className="grid size-8 place-items-center rounded-md bg-navy text-[10px] font-bold tracking-wide text-white">AGS</span>
            <span className="text-md font-semibold">{t('portal.title')}</span>
          </Link>
          <div className="ml-auto flex items-center gap-1.5">
            <form action={setLanguage}>
              <input type="hidden" name="lang" value={lang === 'te' ? 'en' : 'te'} />
              <button className="btn sm" lang={lang === 'te' ? 'en' : 'te'} aria-label={t('lang.label')}>{t('lang.switch')}</button>
            </form>
            <form action="/auth/signout" method="post"><button className="btn sm" aria-label={t('action.signOut')} title={t('action.signOut')}><LogOut className="size-4" /></button></form>
          </div>
        </div>
        {me?.customer && <PortalNav items={items.map(i => ({ ...i }))} />}
      </header>
      <main className="mx-auto max-w-3xl px-4 py-5">
        {me ? children : (
          <div className="rounded-lg border border-line bg-surface p-6 text-center shadow-xs">
            <p className="m-0 mb-3">{t('portal.staffHere')}</p>
            <Link className="btn primary" href="/">{t('portal.openStaff')}</Link>
          </div>
        )}
      </main>
      <footer className="mx-auto max-w-3xl px-4 pb-8 text-xs text-muted">{t('app.disclaimer')}</footer>
      <Suspense><Flash savedLabel={t('state.saved')} /></Suspense>
    </div>
  );
}
