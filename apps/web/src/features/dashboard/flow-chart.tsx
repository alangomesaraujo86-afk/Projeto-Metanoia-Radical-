'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/layout';
import { DataTable } from '@/components/ui/table';
import { count } from '@/lib/format';
import type { DashboardData } from '@/lib/types';
import { toBuckets, type Bucket } from './buckets';

const SERIES = [
  { key: 'incoming', label: 'Entraram', color: 'bg-incoming' },
  { key: 'outgoing', label: 'Saíram', color: 'bg-outgoing' },
] as const;

const niceMax = (value: number) => {
  const step = 10 ** Math.floor(Math.log10(Math.max(value, 4)));
  return Math.ceil(Math.max(value, 4) / step) * step;
};

export function FlowChart({ daily }: { daily: DashboardData['daily'] }) {
  const [asTable, setAsTable] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const buckets = toBuckets(daily);
  const max = niceMax(Math.max(...buckets.flatMap((b) => [b.incoming, b.outgoing])));
  const everyNth = Math.ceil(buckets.length / 8);

  return (
    <Panel title="Unidades movimentadas" actions={<Button variant="ghost" size="sm" onClick={() => setAsTable(!asTable)}>{asTable ? 'Ver gráfico' : 'Ver tabela'}</Button>}>
      {asTable ? (
        <DataTable<Bucket> rows={buckets} rowKey={(b) => b.title} empty="Sem dados."
          columns={[{ header: 'Período', cell: (b) => b.title }, { header: 'Entraram', align: 'right', cell: (b) => count(b.incoming) }, { header: 'Saíram', align: 'right', cell: (b) => count(b.outgoing) }]} />
      ) : (
        <div className="px-5 pt-4 pb-3">
          <ul className="mb-4 flex gap-4 text-xs text-muted">
            {SERIES.map((s) => <li key={s.key} className="flex items-center gap-1.5"><span className={`size-2.5 rounded-sm ${s.color}`} />{s.label}</li>)}
          </ul>
          <div className="flex gap-3">
            <div className="flex h-48 flex-col justify-between text-right text-[11px] text-muted tabular-nums" aria-hidden>
              <span>{count(max)}</span><span>{count(max / 2)}</span><span>0</span>
            </div>
            <div className="relative min-w-0 flex-1">
              <div className="pointer-events-none absolute inset-x-0 top-0 flex h-48 flex-col justify-between" aria-hidden>
                <span className="border-t border-line/70" /><span className="border-t border-line/70" /><span className="border-t border-line" />
              </div>
              <div className="relative flex h-48" onMouseLeave={() => setActive(null)}>
                {buckets.map((bucket, index) => (
                  <div key={bucket.title} tabIndex={0} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onBlur={() => setActive(null)}
                    aria-label={`${bucket.title}: entraram ${bucket.incoming}, saíram ${bucket.outgoing}`}
                    className="relative flex h-full flex-1 items-end justify-center gap-0.5 px-px hover:bg-ink/4">
                    {SERIES.map((s) => (
                      <motion.span key={s.key} className={`w-full max-w-3 rounded-t ${s.color}`} initial={{ height: 0 }} animate={{ height: `${(bucket[s.key] / max) * 100}%` }} transition={{ duration: 0.5, delay: index * 0.01 }} />
                    ))}
                    {active === index && (
                      <div className={`pointer-events-none absolute top-0 z-10 w-max rounded-md bg-ink px-3 py-2 text-xs text-white shadow-lg ${index > buckets.length / 2 ? 'right-1/2' : 'left-1/2'}`}>
                        <p className="font-semibold">{bucket.title}</p>
                        <p>Entraram: {count(bucket.incoming)}</p>
                        <p>Saíram: {count(bucket.outgoing)}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-1.5 flex text-[11px] text-muted" aria-hidden>
                {buckets.map((bucket, index) => <span key={bucket.title} className="flex-1 text-center whitespace-nowrap">{index % everyNth === 0 ? bucket.label : ''}</span>)}
              </div>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}
