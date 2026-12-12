'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Badge, PageHeader, Panel, StockBadge } from '@/components/ui/layout';
import { DataTable } from '@/components/ui/table';
import { Timeline } from '@/features/audit/timeline';
import { MovementDrawer } from '@/features/stock/movement-drawer';
import { api } from '@/lib/api';
import { count, money } from '@/lib/format';
import { useSession } from '@/lib/session';
import type { AuditEntry, ProductDetail, Variant } from '@/lib/types';
import { useAction } from '@/lib/use-action';
import { EditProductDrawer, VariantDrawer } from './product-drawers';

type Open = { kind: 'product' } | { kind: 'variant'; variant?: Variant } | { kind: 'movement'; variant: Variant };

export function ProductView({ id }: { id: string }) {
  const { can } = useSession();
  const [open, setOpen] = useState<Open>();
  const product = useQuery({ queryKey: ['product', id], queryFn: () => api.get<ProductDetail>(`/products/${id}`) });
  const history = useQuery({ queryKey: ['history', id], queryFn: () => api.get<AuditEntry[]>(`/products/${id}/history`) });
  const setStatus = useAction((status: 'active' | 'archived') => api.patch(`/products/${id}`, { status }), { success: 'Situação atualizada.' });

  if (product.error) return <p role="alert">{product.error.message}</p>;
  if (!product.data) return <p className="text-muted">Carregando…</p>;

  const data = product.data;
  const price = data.promoPriceCents ?? data.salePriceCents;
  const total = data.variants.reduce((sum, v) => sum + v.quantity, 0);
  const archived = data.status === 'archived';
  const close = () => setOpen(undefined);
  const facts = [
    ['Preço de venda', money(data.salePriceCents)],
    ['Promocional', data.promoPriceCents === null ? '—' : money(data.promoPriceCents)],
    ['Custo', money(data.costPriceCents)],
    ['Unidades', count(total)],
  ];

  return (
    <>
      <Link href="/catalogo" className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"><ArrowLeft className="size-3.5" /> Catálogo</Link>
      <PageHeader title={data.name} description={[data.code, data.type?.name, data.collectionName].filter(Boolean).join(' · ')}
        actions={can('catalog:write') && (
          <>
            <ConfirmButton label={archived ? 'Reativar' : 'Arquivar'} pending={setStatus.isPending} onConfirm={() => setStatus.mutate(archived ? 'active' : 'archived')} />
            <Button variant="secondary" onClick={() => setOpen({ kind: 'product' })}>Editar</Button>
          </>
        )} />
      {archived && <div className="mb-4"><Badge tone="warn">Arquivado: não recebe movimentações</Badge></div>}
      <div className="grid gap-5">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label} className="bg-surface px-5 py-4"><dt className="text-xs font-semibold text-muted">{label}</dt><dd className="mt-1 font-display text-3xl font-bold">{value}</dd></div>
          ))}
        </dl>
        {data.description && <p className="max-w-3xl text-muted">{data.description}</p>}
        <Panel title="Variações" actions={can('catalog:write') && !archived && <Button size="sm" variant="secondary" onClick={() => setOpen({ kind: 'variant' })}><Plus className="size-3.5" /> Variação</Button>}>
          <DataTable<Variant> rows={data.variants} rowKey={(v) => v._id} empty="Sem variações."
            columns={[
              { header: 'Cor', cell: (v) => v.color },
              { header: 'Tamanho', cell: (v) => <strong>{v.size}</strong> },
              { header: 'SKU', cell: (v) => <code className="font-mono text-xs whitespace-nowrap">{v.sku}</code> },
              { header: 'Quantidade', align: 'right', cell: (v) => <strong>{count(v.quantity)}</strong> },
              { header: 'Mínimo', align: 'right', cell: (v) => count(v.minStock) },
              { header: 'Situação', cell: (v) => v.active ? <StockBadge quantity={v.quantity} minStock={v.minStock} /> : <Badge>Desativada</Badge> },
              { header: '', align: 'right', cell: (v) => (
                <div className="flex justify-end gap-1">
                  {can('catalog:write') && <Button size="sm" variant="ghost" onClick={() => setOpen({ kind: 'variant', variant: v })}>Editar</Button>}
                  {can('stock:write') && v.active && !archived && <Button size="sm" variant="secondary" onClick={() => setOpen({ kind: 'movement', variant: v })}>Movimentar</Button>}
                </div>
              ) },
            ]} />
        </Panel>
        <Panel title="Histórico do produto"><Timeline entries={history.data ?? []} /></Panel>
      </div>
      {open?.kind === 'product' && <EditProductDrawer product={data} onClose={close} />}
      {open?.kind === 'variant' && <VariantDrawer product={data} variant={open.variant} onClose={close} />}
      {open?.kind === 'movement' && (
        <MovementDrawer onClose={close} target={{ variantId: open.variant._id, title: `${data.name} · ${open.variant.color} · ${open.variant.size}`, quantity: open.variant.quantity, priceCents: price }} />
      )}
    </>
  );
}
