import { describe, it, expect } from 'vitest';
import { can, navFor, mayOpen, ROLES } from '@/lib/permissions';
import { DICT } from '@/lib/i18n/dict';

const hrefs = (role: Parameters<typeof navFor>[0]) => navFor(role).flatMap(g => g.items.map(i => i.href));

describe('role menus', () => {
  it('owner sees everything, including staff management', () => {
    expect(hrefs('owner')).toEqual(['/', '/reports', '/jobs', '/jobs/new', '/customers', '/accounts', '/wallets', '/departments', '/staff', '/import']);
  });

  it('counter staff see work and money, no admin and no business reports', () => {
    const h = hrefs('counter');
    expect(h).toContain('/jobs/new');
    expect(h).not.toContain('/reports');
    expect(h).not.toContain('/staff');
    expect(h).not.toContain('/departments');
    expect(navFor('counter')[0].items[0].label).toBe('nav.myWork');
  });

  it('viewer can only look at work and customers', () => {
    expect(hrefs('viewer')).toEqual(['/', '/jobs', '/customers']);
  });

  it('accountant sees money and reports but cannot create requests', () => {
    const h = hrefs('accountant');
    expect(h).toEqual(expect.arrayContaining(['/accounts', '/reports']));
    expect(h).not.toContain('/jobs/new');
  });

  it('only the owner manages staff; only owner/manager reveal full IDs', () => {
    expect(ROLES.filter(r => can(r, 'staff.manage'))).toEqual(['owner']);
    expect(ROLES.filter(r => can(r, 'ids.reveal'))).toEqual(['owner', 'manager']);
  });

  it('pages are refused for roles that do not have them', () => {
    expect(mayOpen('counter', '/staff')).toBe(false);
    expect(mayOpen('counter', '/jobs/123')).toBe(true);
    expect(mayOpen('viewer', '/jobs/new')).toBe(false);
    expect(mayOpen('accountant', '/import')).toBe(false);
    expect(mayOpen('manager', '/import')).toBe(true);
  });
});

describe('labels', () => {
  it('every English label has a Telugu label', () => {
    const missing = Object.keys(DICT.en).filter(k => !DICT.te[k as keyof typeof DICT.te]?.trim());
    expect(missing).toEqual([]);
  });
});
