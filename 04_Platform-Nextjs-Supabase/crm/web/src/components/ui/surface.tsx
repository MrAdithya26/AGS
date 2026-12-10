// Cards, page header, badges, empty states, KPI tiles, pagination, breadcrumbs: the static building blocks.
import * as React from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ChevronRight as Sep, Inbox } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Card({ title, actions, children, className, flush }: { title?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={cn('rounded-lg border border-line bg-surface shadow-xs', className)}>
      {(title || actions) && <header className="flex min-h-12 items-center gap-3 border-b border-line px-4 py-2.5">
        {title && <h2 className="text-base font-semibold text-ink">{title}</h2>}
        {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
      </header>}
      <div className={flush ? '' : 'p-4'}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, crumbs, actions }: { title: string; subtitle?: React.ReactNode; crumbs?: { href?: string; label: string }[]; actions?: React.ReactNode }) {
  return (
    <header className="top">
      <div className="min-w-0">
        {crumbs?.length ? <Breadcrumbs items={crumbs} /> : null}
        <h1 className="truncate">{title}</h1>
        {subtitle && <p className="m-0 text-xs text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-0.5 flex items-center gap-1 text-xs text-muted">
      {items.map((c, i) => <React.Fragment key={i}>
        {i > 0 && <Sep className="size-3 text-faint" aria-hidden />}
        {c.href ? <Link href={c.href} className="hover:text-ink">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
      </React.Fragment>)}
    </nav>
  );
}

const TONES = {
  neutral: 'bg-subtle text-ink-2 border-line',
  info: 'bg-info-soft text-info border-transparent',
  success: 'bg-success-soft text-success border-transparent',
  warning: 'bg-warning-soft text-warning border-transparent',
  danger: 'bg-danger-soft text-danger border-transparent',
  brand: 'bg-saffron-soft text-saffron border-transparent',
} as const;
export type Tone = keyof typeof TONES;

export function Badge({ tone = 'neutral', dot, children, className }: { tone?: Tone; dot?: boolean; children: React.ReactNode; className?: string }) {
  return <span className={cn('inline-flex h-[22px] items-center gap-1.5 whitespace-nowrap rounded-full border px-2 text-xs font-medium', TONES[tone], className)}>
    {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}{children}</span>;
}

/** Workflow outcome → colour. Used for every request status. */
export const outcomeTone = (o?: string | null): Tone => ({ open: 'info', success: 'success', failed: 'danger', cancelled: 'neutral' } as Record<string, Tone>)[o ?? 'open'] ?? 'neutral';

export function EmptyState({ title, hint, action, icon }: { title: string; hint?: string; action?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <div className="grid size-10 place-items-center rounded-full bg-subtle text-muted">{icon ?? <Inbox className="size-5" aria-hidden />}</div>
      <p className="m-0 font-medium text-ink">{title}</p>
      {hint && <p className="m-0 max-w-md text-sm text-muted">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Kpi({ label, value, sub, href }: { label: string; value: React.ReactNode; sub?: React.ReactNode; href?: string }) {
  const body = <>
    <div className="text-xs font-medium text-muted">{label}</div>
    <div className="num mt-1 text-lg font-semibold text-ink">{value}</div>
    {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
  </>;
  const cls = 'block rounded-lg border border-line bg-surface px-4 py-3.5 shadow-xs';
  return href ? <Link href={href} className={cn(cls, 'hover:border-line-strong')}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function Pagination({ page, pages, total, href, labels }: { page: number; pages: number; total: number; href: (p: number) => string; labels: { of: string; newer: string; older: string } }) {
  if (pages <= 1) return null;
  return (
    <nav className="flex items-center justify-end gap-2 pt-3" aria-label="Pagination">
      <span className="num mr-2 text-xs text-muted">{labels.of} · {total}</span>
      {page > 1 ? <Link className="btn sm" href={href(page - 1)}><ChevronLeft className="size-4" aria-hidden />{labels.newer}</Link> : null}
      {page < pages ? <Link className="btn sm" href={href(page + 1)}>{labels.older}<ChevronRight className="size-4" aria-hidden /></Link> : null}
    </nav>
  );
}
