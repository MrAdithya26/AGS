'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { LayoutDashboard, ListChecks, Plus, Users, BarChart3, Wallet, CreditCard, Building2, UserCog, Upload, Menu } from 'lucide-react';
import type { NavIcon } from '@/lib/permissions';
import { cn } from '@/lib/cn';
import { Dialog, DialogContent } from '@/components/ui/dialog';

const ICONS: Record<NavIcon, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard, work: ListChecks, plus: Plus, customers: Users, reports: BarChart3,
  accounts: CreditCard, wallets: Wallet, departments: Building2, staff: UserCog, import: Upload,
};

export type ShellNav = { label: string; items: { href: string; label: string; icon: NavIcon }[] }[];
export type ShellUser = { name: string; role: string; initials: string };

function isActive(path: string, href: string, all: string[]) {
  if (href === '/') return path === '/';
  if (!(path === href || path.startsWith(href + '/'))) return false;
  // the most specific match wins (/jobs/new over /jobs)
  return !all.some(h => h !== href && h.startsWith(href + '/') && (path === h || path.startsWith(h + '/')));
}

function NavList({ nav, onNavigate }: { nav: ShellNav; onNavigate?: () => void }) {
  const path = usePathname(); const all = nav.flatMap(g => g.items.map(i => i.href));
  return (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4" aria-label="Main">
      {nav.map(g => (
        <div key={g.label}>
          <div className="px-2 pb-1.5 text-xs font-medium text-faint">{g.label}</div>
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {g.items.map(i => {
              const Icon = ICONS[i.icon]; const on = isActive(path, i.href, all);
              return <li key={i.href}>
                <Link href={i.href} onClick={onNavigate} aria-current={on ? 'page' : undefined}
                  className={cn('flex h-8 items-center gap-2.5 rounded-md px-2 text-[13.5px] font-medium',
                    on ? 'bg-primary-soft text-primary' : 'text-ink-2 hover:bg-subtle hover:text-ink')}>
                  <Icon className={cn('size-4 shrink-0', on ? 'text-primary' : 'text-muted')} aria-hidden />
                  <span className="truncate">{i.label}</span>
                </Link>
              </li>;
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand({ org }: { org: string }) {
  return (
    <Link href="/" className="flex h-14 shrink-0 items-center gap-2.5 border-b border-line px-4">
      <span className="grid size-8 place-items-center rounded-md bg-navy text-[11px] font-bold tracking-wide text-white">AGS<span className="sr-only"> home</span></span>
      <span className="min-w-0 leading-tight">
        <span className="block text-sm font-semibold text-ink">Business OS</span>
        <span className="block truncate text-xs text-muted">{org}</span>
      </span>
      <span className="ml-auto h-4 w-1 rounded-full bg-saffron" aria-hidden />
    </Link>
  );
}

export function Sidebar({ nav, org, footer }: { nav: ShellNav; org: string; footer: React.ReactNode }) {
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface lg:flex">
      <Brand org={org} />
      <NavList nav={nav} />
      <div className="border-t border-line p-3">{footer}</div>
    </aside>
  );
}

/** Phones and tablets: a menu button in the top bar opens the same navigation as a drawer. */
export function MobileNav({ nav, org, footer, menuLabel }: { nav: ShellNav; org: string; footer: React.ReactNode; menuLabel: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-14 items-center gap-2 border-b border-line bg-surface px-3 lg:hidden">
      <button type="button" onClick={() => setOpen(true)} className="grid size-9 place-items-center rounded-md text-ink-2 hover:bg-subtle" aria-label={menuLabel}><Menu className="size-5" /></button>
      <span className="grid size-7 place-items-center rounded-md bg-navy text-[10px] font-bold text-white">AGS</span>
      <span className="text-sm font-semibold">Business OS</span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={menuLabel} side="left">
          <Brand org={org} />
          <NavList nav={nav} onNavigate={() => setOpen(false)} />
          <div className="border-t border-line p-3">{footer}</div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
