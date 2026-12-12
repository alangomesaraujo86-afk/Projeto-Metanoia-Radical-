'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useDeferredValue, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { PageHeader, Pagination, Panel, StockBadge, Toolbar } from '@/components/ui/layout';
import { DataTable } from '@/components/ui/table';
import { MovementDrawer, type MovementTarget } from '@/features/stock/movement-drawer';
import { api } from '@/lib/api';
import { count } from '@/lib/format';
import { useSession } from '@/lib/session';
import type { Page, ProductType, StockRow } from '@/lib/types';

export default function StockPage() {
  const { can } = useSession();
  const [filter, setFilter] = useState({ search: '', typeId: '', onlyLow: false, page: 1 });
  const query = useDeferredValue(filter);
  const [target, setTarget] = useState<MovementTarget>();
  const types = useQuery({ queryKey: ['types'], queryFn: () => api.get<ProductType[]>('/product-types') });
  const stock = useQuery({ queryKey: ['stock', query], queryFn: () => api.get<Page<StockRow>>('/stock', query), placeholderData: keepPreviousData });
  const change = (patch: Partial<typeof filter>) => setFilter({ ...filter, page: 1, ...patch });

  return (
    <>
      <PageHeader title="Estoque" description="Posição de cada variação. A quantidade só muda por lançamento." />
      <Panel>
        <Toolbar>
          <Input aria-label="Buscar" placeholder="Produto, SKU ou cor" value={filter.search} onChange={(e) => change({ search: e.target.value })} className="max-w-64" />
          <Select aria-label="Tipo" value={filter.typeId} onChange={(e) => change({ typeId: e.target.value })} className="max-w-52">
            <option value="">Todos os tipos</option>
            {types.data?.map((type) => <option key={type._id} value={type._id}>{type.name}</option>)}
          </Select>
          <label className="flex h-10 items-center gap-2 font-medium">
            <input type="checkbox" className="size-4 accent-brand" checked={filter.onlyLow} onChange={(e) => change({ onlyLow: e.target.checked })} /> Só para repor
          </label>
        </Toolbar>
        <DataTable<StockRow>
          rows={stock.data?.items} error={stock.error} rowKey={(row) => row._id} empty="Nenhuma variação encontrada."
          columns={[
            { header: 'Produto', cell: (r) => <Link href={`/catalogo/${r.productId}`} className="font-medium hover:underline">{r.productName}</Link> },
            { header: 'SKU', cell: (r) => <code className="font-mono text-xs whitespace-nowrap">{r.sku}</code> },
            { header: 'Cor / tamanho', cell: (r) => `${r.color} · ${r.size}` },
            { header: 'Quantidade', align: 'right', cell: (r) => <strong>{count(r.quantity)}</strong> },
            { header: 'Mínimo', align: 'right', cell: (r) => count(r.minStock) },
            { header: 'Situação', cell: (r) => <StockBadge quantity={r.quantity} minStock={r.minStock} /> },
            { header: '', align: 'right', cell: (r) => can('stock:write') && (
              <Button variant="secondary" size="sm" onClick={() => setTarget({ variantId: r._id, title: `${r.productName} · ${r.color} · ${r.size}`, quantity: r.quantity, priceCents: r.promoPriceCents ?? r.salePriceCents })}>Movimentar</Button>
            ) },
          ]}
        />
        {stock.data && <Pagination {...stock.data} onChange={(page) => setFilter({ ...filter, page })} />}
      </Panel>
      {target && <MovementDrawer target={target} onClose={() => setTarget(undefined)} />}
    </>
  );
}
