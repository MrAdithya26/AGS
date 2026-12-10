# Design system

Tokens live in `web/src/app/globals.css` (`@theme`). Use the Tailwind names (`bg-primary`, `text-muted`) – never raw hex in screens.

## Colours

| Token | Hex | Use |
| --- | --- | --- |
| bg | #F6F7F9 | page background |
| surface | #FFFFFF | cards, tables, inputs |
| ink | #172033 | main text |
| muted | #667085 | secondary text |
| line | #E9EDF2 | borders |
| primary | #245B55 | main buttons, active menu, focus |
| navy | #0E1B34 | brand mark, theme colour |
| saffron | #C2410C | small brand accents only |
| success / warning / danger / info | #157347 / #B7791F / #B42318 / #2563EB | status |

Each status colour has a `-soft` background. No gradients, glass effects or glows. Light mode first; all colours are tokens so dark mode can be added.

## Type

Inter for English, Noto Sans Telugu for Telugu (self-hosted, `web/src/app/fonts/`). Sizes 12/13/14/16/20/24 px (`text-xs` … `text-xl`). Money uses `num` (tabular figures). Telugu text gets line height 1.7 so vowel signs never clip – mark it with `lang="te"`.

## Components (`web/src/components/ui/`)

| Component | Use |
| --- | --- |
| `Button` | variants primary / secondary / ghost / danger / link; sizes sm / md / lg / icon |
| `Field`, `Input`, `Select`, `Textarea` | label (+ Telugu label), hint, error |
| `Card`, `PageHeader`, `Breadcrumbs` | page structure |
| `Badge` + `outcomeTone()` | request status colours |
| `Kpi`, `EmptyState`, `Pagination` | dashboards and lists |
| `Dialog`, `ConfirmSubmit` | confirm before money, delete or other risky actions |
| `Flash` | turns `?saved=1` / `?error=…` into a toast |

## Layout

Sidebar 248 px (drawer under 1024 px), sticky top bar 56 px, content max 1440 px, 24–28 px padding (16 px on phones). Icons: Lucide, 16 px in menus and buttons.

## Writing

Plain words, Telugu + English. Every label lives in `web/src/lib/i18n/dict.ts`; a test fails if a Telugu label is missing. Customer-facing pages must say AGS is an independent private service, not a government service (`app.disclaimer`).
