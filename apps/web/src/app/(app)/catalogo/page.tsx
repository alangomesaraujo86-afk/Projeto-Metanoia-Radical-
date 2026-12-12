'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useDeferredValue, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { Badge, PageHeader, Pagination, Panel, Toolbar } from '@/components/ui/layout';
import { DataTable } from '@/components/ui/table';
import { TypesDrawer } from '@/features/catalog/types-drawer';
import { api } from '@/lib/api';
import { count, money } from '@/lib/format';
import { useSession } from '@/lib/session';
import type { Page, ProductRow, ProductType } from '@/lib/types';

export default function CatalogPage() {
  const { can } = useSession();
  const [filter, setFilter] = useState({ search: '', typeId: '', status: 'active', page: 1 });
  const query = useDeferredValue(filter);
  const [managingTypes, setManagingTypes] = useState(false);
  const types = useQuery({ queryKey: ['types'], queryFn: () => api.get<ProductType[]>('/product-types') });
  const products = useQuery({ queryKey: ['products', query], queryFn: () => api.get<Page<ProductRow>>('/products', query), placeholderData: keepPreviousData });
  const change = (patch: Partial<typeof filter>) => setFilter({ ...filter, page: 1, ...patch });

  return (
    <>
      <PageHeader title="Catálogo" description="Camisas, bonés, canecas e tudo o que a RDCL guarda."
        actions={can('catalog:write') && (
          <>
            <Button variant="secondary" onClick={() => setManagingTypes(true)}>Tipos e grades</Button>
            <ButtonLink href="/catalogo/novo"><Plus className="size-4" /> Novo produto</ButtonLink>
          </>
        )} />
      <Panel>
        <Toolbar>
          <Input aria-label="Buscar" placeholder="Nome, código ou coleção" value={filter.search} onChange={(e) => change({ search: e.target.value })} className="max-w-64" />
          <Select aria-label="Tipo" value={filter.typeId} onChange={(e) => change({ typeId: e.target.value })} className="max-w-52">
            <option value="">Todos os tipos</option>
            {types.data?.map((type) => <option key={type._id} value={type._id}>{type.name}</option>)}
          </Select>
          <Select aria-label="Situação" value={filter.status} onChange={(e) => change({ status: e.target.value })} className="max-w-40">
            <option value="active">Ativos</option><option value="archived">Arquivados</option>
          </Select>
        </Toolbar>
        <DataTable<ProductRow>
          rows={products.data?.items} error={products.error} rowKey={(p) => p._id} empty="Nenhum produto encontrado."
          columns={[
            { header: 'Produto', cell: (p) => (
              <Link href={`/catalogo/${p._id}`} className="block min-w-56 hover:underline">
                <span className="font-semibold">{p.name}</span>
                <span className="block font-mono text-xs text-muted">{p.code}{p.collectionName && ` · ${p.collectionName}`}</span>
              </Link>
            ) },
            { header: 'Tipo', cell: (p) => p.typeName },
            { header: 'Preço', align: 'right', cell: (p) => (
              <span className="whitespace-nowrap">
                {p.promoPriceCents !== null && <s className="mr-2 text-xs text-muted">{money(p.salePriceCents)}</s>}
                {money(p.promoPriceCents ?? p.salePriceCents)}
              </span>
            ) },
            { header: 'Variações', align: 'right', cell: (p) => p.variantCount },
            { header: 'Unidades', align: 'right', cell: (p) => <strong>{count(p.quantity)}</strong> },
            { header: 'Situação', cell: (p) => p.status === 'archived' ? <Badge>Arquivado</Badge> : p.lowStockCount ? <Badge tone="warn">{p.lowStockCount} para repor</Badge> : <Badge tone="ok">Em dia</Badge> },
          ]}
        />
        {products.data && <Pagination {...products.data} onChange={(page) => setFilter({ ...filter, page })} />}
      </Panel>
      {managingTypes && <TypesDrawer onClose={() => setManagingTypes(false)} />}
    </>
  );
}
