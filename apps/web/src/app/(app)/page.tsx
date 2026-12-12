'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import { NumberTicker } from '@/components/motion/number-ticker';
import { Select } from '@/components/ui/field';
import { PageHeader, Panel, StockBadge } from '@/components/ui/layout';
import { FlowChart } from '@/features/dashboard/flow-chart';
import { api } from '@/lib/api';
import { count, money, signed, when } from '@/lib/format';
import { MOVEMENT_LABELS, type DashboardData } from '@/lib/types';

function Stat({ label, value, format, note }: { label: string; value: number; format: (v: number) => string; note: string }) {
  return (
    <div className="bg-surface px-5 py-4">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-1 font-display text-4xl font-bold"><NumberTicker value={value} format={format} /></p>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </div>
  );
}

export default function OverviewPage() {
  const [days, setDays] = useState(30);
  const { data, error } = useQuery({ queryKey: ['dashboard', days], queryFn: () => api.get<DashboardData>('/dashboard', { days }) });

  return (
    <>
      <PageHeader title="Visão geral" description="Situação do estoque agora e o que aconteceu no período."
        actions={
          <Select aria-label="Período" value={days} onChange={(event) => setDays(Number(event.target.value))} className="w-44">
            <option value={7}>Últimos 7 dias</option><option value={30}>Últimos 30 dias</option><option value={90}>Últimos 90 dias</option><option value={365}>Último ano</option>
          </Select>
        } />
      {error && <p role="alert">{error.message}</p>}
      {!data ? (!error && <p className="text-muted">Carregando…</p>) : (
        <div className="grid gap-5">
          <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Unidades em estoque" value={data.stock.units} format={count} note={`${count(data.stock.products)} produtos ativos`} />
            <Stat label="Estoque a preço de venda" value={data.stock.saleCents} format={money} note={`Custo: ${money(data.stock.costCents)}`} />
            <Stat label="Vendas líquidas no período" value={data.sales.grossCents - data.sales.returnsCents} format={money} note={`${count(data.sales.units)} un. vendidas · devoluções ${money(data.sales.returnsCents)}`} />
            <Stat label="Variações para repor" value={data.stock.lowStockCount} format={count} note="No estoque mínimo ou abaixo" />
          </div>
          <FlowChart daily={data.daily} />
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Mais vendidos">
              <ol className="grid gap-4 p-5">
                {data.topProducts.length === 0 && <li className="text-muted">Nenhuma venda no período.</li>}
                {data.topProducts.map((product) => (
                  <li key={product._id}>
                    <div className="flex justify-between gap-3">
                      <Link href={`/catalogo/${product._id}`} className="truncate font-medium hover:underline">{product.name}</Link>
                      <span className="whitespace-nowrap text-muted tabular-nums">{count(product.units)} un. · {money(product.totalCents)}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded bg-paper">
                      <motion.div className="h-full rounded bg-ink" initial={{ width: 0 }} animate={{ width: `${(product.units / data.topProducts[0]!.units) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ol>
            </Panel>
            <Panel title="Repor em breve" actions={<Link href="/estoque" className="text-xs font-semibold text-muted hover:text-ink">Ver estoque</Link>}>
              <ul className="divide-y divide-line/70">
                {data.lowStock.length === 0 && <li className="p-5 text-muted">Nada abaixo do mínimo.</li>}
                {data.lowStock.map((item) => (
                  <li key={item._id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                    <Link href={`/catalogo/${item.productId}`} className="min-w-0 hover:underline">
                      <span className="block truncate font-medium">{item.productName}</span>
                      <span className="text-xs text-muted">{item.color} · {item.size} · {item.quantity} un.</span>
                    </Link>
                    <StockBadge quantity={item.quantity} minStock={item.minStock} />
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
          <Panel title="Últimos lançamentos" actions={<Link href="/movimentacoes" className="text-xs font-semibold text-muted hover:text-ink">Ver tudo</Link>}>
            <ul className="divide-y divide-line/70">
              {data.recent.length === 0 && <li className="p-5 text-muted">Nenhuma movimentação ainda. Comece cadastrando um produto no catálogo.</li>}
              {data.recent.map((m) => (
                <li key={m._id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-2.5">
                  <span><strong className="tabular-nums">{signed(m.delta)}</strong> {m.productName} <span className="text-muted">({m.color}, {m.size})</span></span>
                  <span className="text-xs text-muted">{MOVEMENT_LABELS[m.type]} · {m.authorName} · {when(m.createdAt)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}
    </>
  );
}
