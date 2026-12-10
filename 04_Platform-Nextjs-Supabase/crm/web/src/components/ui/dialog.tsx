'use client';
// Dialogs and the confirmation dialog used before money, delete and other risky actions.
import * as React from 'react';
import * as D from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from './button';

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({ title, description, children, className, side }: { title: string; description?: string; children: React.ReactNode; className?: string; side?: 'left' }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-40 bg-[rgba(16,24,40,.35)]" />
      <D.Content className={cn(side === 'left'
        ? 'fixed inset-y-0 left-0 z-50 flex w-[min(300px,86vw)] flex-col bg-surface shadow-pop outline-none'
        : 'fixed left-1/2 top-1/2 z-50 w-[min(460px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-line bg-surface p-5 shadow-pop outline-none', className)}>
        <div className={cn('flex items-start gap-3', side === 'left' && 'sr-only')}>
          <div className="min-w-0">
            <D.Title className="m-0 text-md font-semibold text-ink">{title}</D.Title>
            {description ? <D.Description className="mt-1 text-sm text-muted">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
          </div>
          <D.Close className="ml-auto rounded-md p-1 text-muted hover:bg-subtle hover:text-ink" aria-label="Close"><X className="size-4" /></D.Close>
        </div>
        {children}
      </D.Content>
    </D.Portal>
  );
}

/**
 * Wraps a submit button: the form is submitted only after the person confirms.
 * Usage: <ConfirmSubmit title="Record refund of ₹500?" confirmLabel="Record refund">Refund</ConfirmSubmit> inside a <form>.
 */
export function ConfirmSubmit({ title, description, confirmLabel, cancelLabel = 'Cancel', danger, children, className }: {
  title: string; description?: string; confirmLabel: string; cancelLabel?: string; danger?: boolean; children: React.ReactNode; className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={ref} type="button" className={className ?? 'btn'} onClick={() => setOpen(true)}>{children}</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={title} description={description}>
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" onClick={() => setOpen(false)}>{cancelLabel}</Button>
            <Button type="button" variant={danger ? 'danger' : 'primary'} onClick={() => { setOpen(false); ref.current?.form?.requestSubmit(); }}>{confirmLabel}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
