// Request progress: finished steps ticked, the current one highlighted. Works on server and client pages.
import { CheckCircle2, Circle, CircleDot } from 'lucide-react';
import { cn } from '@/lib/cn';

export type StepItem = { key: string; label: string; label_te: string; state: 'done' | 'current' | 'todo' };

export function StepProgress({ steps, lang, failed }: { steps: StepItem[]; lang: 'te' | 'en'; failed?: boolean }) {
  return (
    <ol className="m-0 flex list-none flex-col gap-0 p-0">
      {steps.map((s, i) => {
        const label = lang === 'te' ? s.label_te || s.label : s.label;
        const Icon = s.state === 'done' ? CheckCircle2 : s.state === 'current' ? CircleDot : Circle;
        return (
          <li key={s.key} className="relative flex gap-3 pb-4 last:pb-0" aria-current={s.state === 'current' ? 'step' : undefined}>
            {i < steps.length - 1 && <span className={cn('absolute top-6 left-[11px] h-[calc(100%-20px)] w-0.5', s.state === 'done' ? 'bg-success' : 'bg-line')} aria-hidden />}
            <Icon className={cn('size-6 shrink-0', s.state === 'done' && 'text-success', s.state === 'current' && (failed ? 'text-danger' : 'text-primary'), s.state === 'todo' && 'text-faint')} aria-hidden />
            <span className={cn('pt-0.5 text-base', s.state === 'current' ? 'font-semibold text-ink' : s.state === 'done' ? 'text-ink-2' : 'text-muted')} lang={lang}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
