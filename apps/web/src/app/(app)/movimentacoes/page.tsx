'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import Link from 'next/link';
import { useDeferredValue, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/field';
import { Badge, PageHeader, Pagination, Panel, Toolbar } from '@/components/ui/layout';
import { DataTable } from '@/components/ui/table';
import { ReversalDrawer } from '@/features/stock/reversal-drawer';
import { api, withQuery } from '@/lib/api';
import { downloadFile } from '@/lib/download';
import { money, signed, when } from '@/lib/format';
import { useSession } from '@/lib/session';
import { MOVEMENT_LABELS, type Movement, type Page } from '@/lib/types';
import { useAction } from '@/lib/use-action';

export default function MovementsPage() {
  const { can } = useSession();
  const [filter, setFilter] = useState({ search: '', type: '', from: '', to: '', page: 1 });
  const query = useDeferredValue(filter);
  const [reversing, setReversing] = useState<Movement>();
  const movements = useQuery({ queryKey: ['movements', query], queryFn: () => api.get<Page<Movement>>('/movements', query), placeholderData: keepPreviousData });
  const change = (patch: Partial<typeof filter>) => setFilter({ ...filter, page: 1, ...patch });
  const exportCsv = useAction(() => downloadFile(withQuery('/api/movements/export.csv', { ...filter, page: undefined }), 'movimentacoes.csv'));

  return (
    <>
      <PageHeader title="Movimentações" description="Extrato completo do estoque. Lançamentos não são apagados: erros se corrigem com estorno."
        actions={<Button variant="secondary" pending={exportCsv.isPending} onClick={() => exportCsv.mutate()}><Download className="size-4" /> Exportar CSV</Button>} />
      <Panel>
        <Toolbar>
          <Field label="Buscar"><Input placeholder="Produto, SKU, pessoa ou motivo" value={filter.search} onChange={(e) => change({ search: e.target.value })} className="w-64" /></Field>
          <Field label="Tipo">
            <Select value={filter.type} onChange={(e) => change({ type: e.target.value })} className="w-48">
              <option value="">Todos</option>
              {Object.entries(MOVEMENT_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </Select>
          </Field>
          <Field label="De"><Input type="date" value={filter.from} onChange={(e) => change({ from: e.target.value })} /></Field>
          <Field label="Até"><Input type="date" value={filter.to} onChange={(e) => change({ to: e.target.value })} /></Field>
        </Toolbar>
        <DataTable<Movement>
          rows={movements.data?.items} error={movements.error} rowKey={(m) => m._id} empty="Nenhuma movimentação nesse filtro."
          columns={[
            { header: 'Data', cell: (m) => <span className="whitespace-nowrap">{when(m.createdAt)}</span> },
            { header: 'Tipo', cell: (m) => <Badge tone={m.type === 'reversal' ? 'warn' : m.delta > 0 ? 'ok' : 'neutral'}>{MOVEMENT_LABELS[m.type]}</Badge> },
            { header: 'Produto', cell: (m) => (
              <div className="min-w-52">
                <Link href={`/catalogo/${m.productId}`} className="font-medium hover:underline">{m.productName}</Link>
                <span className="block text-xs text-muted">{m.color} · {m.size}{m.reason && ` · ${m.reason}`}</span>
              </div>
            ) },
            { header: 'Qtd.', align: 'right', cell: (m) => <strong className={m.reversedBy ? 'line-through opacity-50' : ''}>{signed(m.delta)}</strong> },
            { header: 'Saldo', align: 'right', cell: (m) => m.balanceAfter },
            { header: 'Valor', align: 'right', cell: (m) => (m.totalCents ? money(m.totalCents) : '—') },
            { header: 'Responsável', cell: (m) => m.authorName },
            { header: '', align: 'right', cell: (m) =>
              m.reversedBy ? <Badge tone="warn">Estornada</Badge>
              : m.type !== 'reversal' && can('stock:write') ? <Button variant="ghost" size="sm" onClick={() => setReversing(m)}>Estornar</Button> : null },
          ]}
        />
        {movements.data && <Pagination {...movements.data} onChange={(page) => setFilter({ ...filter, page })} />}
      </Panel>
      {reversing && <ReversalDrawer movement={reversing} onClose={() => setReversing(undefined)} />}
    </>
  );
}
