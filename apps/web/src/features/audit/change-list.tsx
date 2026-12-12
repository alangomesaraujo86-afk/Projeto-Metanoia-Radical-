import { money } from '@/lib/format';
import { MOVEMENT_LABELS, ROLE_LABELS, type AuditEntry } from '@/lib/types';

const FIELDS: Record<string, string> = {
  name: 'Nome', collectionName: 'Coleção', description: 'Descrição', costPriceCents: 'Custo', salePriceCents: 'Preço de venda',
  promoPriceCents: 'Preço promocional', status: 'Situação', quantity: 'Quantidade', color: 'Cor', sku: 'SKU', minStock: 'Estoque mínimo',
  active: 'Ativo', role: 'Perfil', sizes: 'Tamanhos',
};
const VALUES: Record<string, string> = { ...MOVEMENT_LABELS, ...ROLE_LABELS, archived: 'Arquivado' };

function show(field: string, value: unknown): string {
  if (value === null || value === '') return 'vazio';
  if (field.endsWith('Cents')) return money(value as number);
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
  if (Array.isArray(value)) return value.join(', ');
  if (field === 'status') return value === 'active' ? 'Ativo' : 'Arquivado';
  return VALUES[String(value)] ?? String(value);
}

export function ChangeList({ changes }: { changes: AuditEntry['changes'] }) {
  if (!changes?.length) return null;
  return (
    <ul className="mt-1 grid gap-0.5 text-xs text-muted">
      {changes.map((c) => (
        <li key={c.field}><span className="font-semibold">{FIELDS[c.field] ?? c.field}:</span> {show(c.field, c.before)} → <span className="text-ink">{show(c.field, c.after)}</span></li>
      ))}
    </ul>
  );
}
