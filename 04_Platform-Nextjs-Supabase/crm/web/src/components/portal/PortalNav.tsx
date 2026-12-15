'use client';
// Tabs under the portal header. Scrolls sideways on small phones; the current page is marked.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, List, Plus, User, Users } from 'lucide-react';
import { cn } from '@/lib/cn';

const ICONS = { list: List, plus: Plus, file: FileText, users: Users, user: User };
type Item = { href: string; label: string; icon: keyof typeof ICONS };

export function PortalNav({ items }: { items: Item[] }) {
  const path = usePathname();
  const active = (href: string) => href === '/portal' ? path === '/portal' || path.startsWith('/portal/r/') : path.startsWith(href);
  return (
    <nav className="mx-auto flex max-w-3xl gap-1 overflow-x-auto px-2" aria-label="My AGS">
      {items.map(i => {
        const Icon = ICONS[i.icon]; const on = active(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={on ? 'page' : undefined}
            className={cn('flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm no-underline', on ? 'border-primary font-semibold text-primary' : 'border-transparent text-ink-2 hover:text-ink')}>
            <Icon className="size-4" aria-hidden />{i.label}
          </Link>
        );
      })}
    </nav>
  );
}
