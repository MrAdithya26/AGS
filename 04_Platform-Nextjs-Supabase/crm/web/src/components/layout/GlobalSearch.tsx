'use client';
// Search across requests and customers from any page. Ctrl+K (or /) jumps to the box.
import { useEffect, useRef } from 'react';
import { Search } from 'lucide-react';

export function GlobalSearch({ placeholder, label }: { placeholder: string; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); ref.current?.focus(); ref.current?.select(); }
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <form action="/search" role="search" className="flex h-12 items-center border-b border-line bg-subtle px-4 md:px-7">
      <label className="flex h-8 w-full max-w-md items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-sm text-muted shadow-xs focus-within:border-primary focus-within:ring-3 focus-within:ring-primary-soft">
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="sr-only">{label}</span>
        <input ref={ref} name="q" type="search" placeholder={placeholder} autoComplete="off" className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint" />
        <kbd className="hidden rounded border border-line px-1.5 text-[11px] text-faint sm:inline">Ctrl K</kbd>
      </label>
    </form>
  );
}
