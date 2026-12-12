import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { Button } from './button';

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl leading-none font-bold uppercase">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ title, actions, children, className }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={clsx('overflow-hidden rounded-lg border border-line bg-surface', className)}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 className="text-lg font-semibold uppercase">{title}</h2>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export const Toolbar = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-end gap-3 border-b border-line bg-paper/50 px-5 py-3">{children}</div>
);

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'ok' | 'warn' | 'bad'; children: ReactNode }) {
  const tones = {
    neutral: 'bg-ink/6 text-ink/75',
    ok: 'bg-ok-soft text-ok',
    warn: 'bg-warn-soft text-warn',
    bad: 'bg-brand-soft text-brand-dark',
  };
  return <span className={clsx('inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold whitespace-nowrap', tones[tone])}>{children}</span>;
}

export function StockBadge({ quantity, minStock }: { quantity: number; minStock: number }) {
  if (quantity === 0) return <Badge tone="bad">Esgotado</Badge>;
  if (quantity <= minStock) return <Badge tone="warn">Baixo</Badge>;
  return <Badge tone="ok">Em estoque</Badge>;
}

export function Pagination({ page, pageSize, total, onChange }: { page: number; pageSize: number; total: number; onChange: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <footer className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-muted">
      <span>{total} {total === 1 ? 'registro' : 'registros'} · página {page} de {pages}</span>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Anterior</Button>
        <Button variant="secondary" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Próxima</Button>
      </div>
    </footer>
  );
}
