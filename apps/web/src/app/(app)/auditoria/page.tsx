'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDeferredValue, useState } from 'react';
import { Field, Input, Select } from '@/components/ui/field';
import { PageHeader, Pagination, Panel, Toolbar } from '@/components/ui/layout';
import { Timeline } from '@/features/audit/timeline';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import type { AuditEntry, Page } from '@/lib/types';

const CATEGORIES = { auth: 'Acessos', user: 'Usuários', invitation: 'Convites', product: 'Catálogo', stock: 'Estoque', export: 'Exportações' };

export default function AuditPage() {
  const { can } = useSession();
  const allowed = can('audit:read');
  const [filter, setFilter] = useState({ category: '', search: '', from: '', to: '', page: 1 });
  const query = useDeferredValue(filter);
  const log = useQuery({ queryKey: ['audit', query], queryFn: () => api.get<Page<AuditEntry>>('/audit', query), placeholderData: keepPreviousData, enabled: allowed });
  const change = (patch: Partial<typeof filter>) => setFilter({ ...filter, page: 1, ...patch });

  if (!allowed) return <p role="alert">Seu perfil não permite ver a auditoria.</p>;

  return (
    <>
      <PageHeader title="Auditoria" description="Tudo o que aconteceu no sistema. Os registros não podem ser alterados." />
      <Panel>
        <Toolbar>
          <Field label="Área">
            <Select value={filter.category} onChange={(e) => change({ category: e.target.value })} className="w-44">
              <option value="">Todas</option>
              {Object.entries(CATEGORIES).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </Select>
          </Field>
          <Field label="Buscar"><Input placeholder="Pessoa ou descrição" value={filter.search} onChange={(e) => change({ search: e.target.value })} className="w-60" /></Field>
          <Field label="De"><Input type="date" value={filter.from} onChange={(e) => change({ from: e.target.value })} /></Field>
          <Field label="Até"><Input type="date" value={filter.to} onChange={(e) => change({ to: e.target.value })} /></Field>
        </Toolbar>
        {log.error ? <p className="p-5" role="alert">{log.error.message}</p> : log.data ? <Timeline entries={log.data.items} showOrigin /> : <p className="p-5 text-muted">Carregando…</p>}
        {log.data && <Pagination {...log.data} onChange={(page) => setFilter({ ...filter, page })} />}
      </Panel>
    </>
  );
}
