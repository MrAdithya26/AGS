import * as React from 'react';
import { cn } from '@/lib/cn';

const control = 'w-full min-h-9 rounded-md border border-line-strong bg-surface px-2.5 py-1.5 text-base text-ink shadow-xs outline-none placeholder:text-faint focus:border-primary focus:ring-3 focus:ring-primary-soft disabled:bg-subtle disabled:text-muted aria-invalid:border-danger';

export const Input = ({ className, ...p }: React.InputHTMLAttributes<HTMLInputElement>) => <input className={cn(control, className)} {...p} />;
export const Select = ({ className, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) => <select className={cn(control, 'pr-8', className)} {...p} />;
export const Textarea = ({ className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea className={cn(control, 'min-h-20', className)} {...p} />;

/** Label + control + hint/error, stacked. `te` adds a Telugu label next to the English one. */
export function Field({ label, te, hint, error, required, children, className }: {
  label: string; te?: string; hint?: string; error?: string | null; required?: boolean; children: React.ReactNode; className?: string;
}) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-sm font-medium text-ink-2">
        {label}{te && <span lang="te" className="ml-1.5 font-normal text-muted">{te}</span>}{required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
      </span>
      {children}
      {error ? <span className="text-xs text-danger" role="alert">{error}</span> : hint ? <span className="text-xs text-muted">{hint}</span> : null}
    </label>
  );
}
