import { Suspense } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { LogOut, ShieldAlert } from 'lucide-react';
import { currentStaff } from '@/lib/supabase/server';
import { getT } from '@/lib/i18n/server';
import { setLanguage } from '@/lib/i18n/actions';
import { navFor, mayOpen, isRole } from '@/lib/permissions';
import { Sidebar, MobileNav, type ShellNav } from '@/components/layout/Sidebar';
import { GlobalSearch } from '@/components/layout/GlobalSearch';
import { Flash } from '@/components/ui/flash';
import { EmptyState } from '@/components/ui/surface';

export const dynamic = 'force-dynamic';

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const [{ user, staff }, { lang, t }, h] = await Promise.all([currentStaff(), getT(), headers()]);
  if (!user) redirect('/login');
  if (!staff) redirect('/portal');   // customer logins have no staff row: send them to My AGS
  const role = staff?.active && isRole(staff.role) ? staff.role : null;
  const path = h.get('x-ags-path') || '/';

  const nav: ShellNav = role ? navFor(role).map(g => ({ label: t(g.label), items: g.items.map(i => ({ href: i.href, label: t(i.label), icon: i.icon })) })) : [];
  const name = staff?.name || user.email || '';
  const initials = name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join('');

  const footer = (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-subtle text-xs font-semibold text-ink-2">{initials}</span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-medium text-ink">{name}</span>
          <span className="block truncate text-xs text-muted">{role ? t(`role.${role}`) : '—'}</span>
        </span>
      </div>
      <div className="flex gap-1.5">
        <form action={setLanguage} className="flex-1">
          <input type="hidden" name="lang" value={lang === 'te' ? 'en' : 'te'} />
          <button className="btn sm w-full" lang={lang === 'te' ? 'en' : 'te'} aria-label={t('lang.label')}>{t('lang.switch')}</button>
        </form>
        <form action="/auth/signout" method="post"><button className="btn sm" aria-label={t('action.signOut')} title={t('action.signOut')}><LogOut className="size-4" /></button></form>
      </div>
    </div>
  );

  let body: React.ReactNode = children;
  if (!role) body = <div className="content"><div className="banner">{t('access.pending')}</div></div>;
  else if (!mayOpen(role, path)) body = <div className="content"><EmptyState icon={<ShieldAlert className="size-5" />} title="Not available for your role" hint="Ask the owner if you need this page." /></div>;

  return (
    <div className="shell">
      <Sidebar nav={nav} org={t('app.org')} footer={footer} />
      <div className="main">
        <MobileNav nav={nav} org={t('app.org')} footer={footer} menuLabel={t('nav.menu')} />
        {role && <GlobalSearch placeholder={t('search.placeholder')} label={t('nav.search')} />}
        {body}
      </div>
      <Suspense><Flash savedLabel={t('state.saved')} /></Suspense>
    </div>
  );
}
