// What each staff role may see and do in the app. The database (RLS) is the real guard;
// this map decides which screens and buttons each role is shown, so nobody sees modules they can't use.
import type { Key } from './i18n/dict';

export const ROLES = ['owner', 'manager', 'counter', 'agent', 'accountant', 'viewer'] as const;
export type Role = (typeof ROLES)[number];

export type Capability =
  | 'dashboard.business'   // company-wide revenue and staff figures
  | 'work.view' | 'work.create'
  | 'customers.view' | 'customers.edit' | 'customers.export' | 'ids.reveal'
  | 'money.collect' | 'accounts.view' | 'wallets.view' | 'wallets.manage'
  | 'reports.view'
  | 'catalogue.manage' | 'staff.manage' | 'data.import';

const CAN: Record<Role, readonly Capability[]> = {
  owner: ['dashboard.business', 'work.view', 'work.create', 'customers.view', 'customers.edit', 'customers.export', 'ids.reveal',
    'money.collect', 'accounts.view', 'wallets.view', 'wallets.manage', 'reports.view', 'catalogue.manage', 'staff.manage', 'data.import'],
  manager: ['dashboard.business', 'work.view', 'work.create', 'customers.view', 'customers.edit', 'customers.export', 'ids.reveal',
    'money.collect', 'accounts.view', 'wallets.view', 'wallets.manage', 'reports.view', 'catalogue.manage', 'data.import'],
  counter: ['work.view', 'work.create', 'customers.view', 'customers.edit', 'money.collect', 'accounts.view', 'wallets.view'],
  agent: ['work.view', 'work.create', 'customers.view', 'customers.edit', 'money.collect', 'accounts.view'],
  accountant: ['dashboard.business', 'work.view', 'customers.view', 'accounts.view', 'wallets.view', 'reports.view'],
  viewer: ['work.view', 'customers.view'],
};

export const can = (role: Role | null | undefined, cap: Capability) => !!role && CAN[role].includes(cap);
export const isRole = (v: unknown): v is Role => (ROLES as readonly string[]).includes(String(v));

export type NavIcon = 'dashboard' | 'work' | 'plus' | 'customers' | 'reports' | 'accounts' | 'wallets' | 'departments' | 'staff' | 'import';
export type NavItem = { href: string; label: Key; icon: NavIcon; cap: Capability | null; home?: boolean };
export type NavGroup = { label: Key; items: NavItem[] };

const NAV: NavGroup[] = [
  { label: 'nav.overview', items: [
    { href: '/', label: 'nav.dashboard', icon: 'dashboard', cap: null, home: true },
    { href: '/reports', label: 'nav.reports', icon: 'reports', cap: 'reports.view' },
  ] },
  { label: 'nav.work', items: [
    { href: '/jobs', label: 'nav.jobs', icon: 'work', cap: 'work.view' },
    { href: '/jobs/new', label: 'nav.newJob', icon: 'plus', cap: 'work.create' },
    { href: '/customers', label: 'nav.customers', icon: 'customers', cap: 'customers.view' },
  ] },
  { label: 'nav.money', items: [
    { href: '/accounts', label: 'nav.accounts', icon: 'accounts', cap: 'accounts.view' },
    { href: '/wallets', label: 'nav.wallets', icon: 'wallets', cap: 'wallets.view' },
  ] },
  { label: 'nav.admin', items: [
    { href: '/departments', label: 'nav.departments', icon: 'departments', cap: 'catalogue.manage' },
    { href: '/staff', label: 'nav.staff', icon: 'staff', cap: 'staff.manage' },
    { href: '/import', label: 'nav.import', icon: 'import', cap: 'data.import' },
  ] },
];

/** The menu for one role: only what they may use, empty groups removed. Staff without business figures see "My work". */
export function navFor(role: Role): NavGroup[] {
  return NAV.map(g => ({
    ...g,
    items: g.items.filter(i => i.cap === null || can(role, i.cap))
      .map(i => (i.home && !can(role, 'dashboard.business') ? { ...i, label: 'nav.myWork' as Key } : i)),
  })).filter(g => g.items.length);
}

/** Pages a role may open (checked again on the server for each page). */
export const ROUTE_CAP: [prefix: string, cap: Capability][] = [
  ['/reports', 'reports.view'], ['/jobs/new', 'work.create'], ['/jobs', 'work.view'], ['/customers', 'customers.view'],
  ['/accounts', 'accounts.view'], ['/wallets', 'wallets.view'], ['/departments', 'catalogue.manage'],
  ['/staff', 'staff.manage'], ['/import', 'data.import'], ['/export', 'reports.view'],
];
export function mayOpen(role: Role, path: string) {
  const rule = ROUTE_CAP.find(([p]) => path === p || path.startsWith(p + '/'));
  return !rule || can(role, rule[1]);
}
