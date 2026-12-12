import { when } from '@/lib/format';
import type { AuditEntry } from '@/lib/types';
import { ChangeList } from './change-list';

export function Timeline({ entries, showOrigin }: { entries: AuditEntry[]; showOrigin?: boolean }) {
  if (!entries.length) return <p className="p-5 text-muted">Nenhum registro.</p>;
  return (
    <ol className="px-5 py-4">
      {entries.map((entry) => (
        <li key={entry._id} className="relative border-l border-line pb-5 pl-5 last:pb-0">
          <span className={`absolute top-1.5 -left-1 size-2 rounded-full ${/failed|reset|revoked|loss|reversal/.test(entry.action) ? 'bg-brand' : 'bg-ink'}`} />
          <p className="font-medium">{entry.summary}</p>
          <p className="text-xs text-muted">
            {when(entry.createdAt)} · {entry.actorName ?? entry.actorEmail ?? 'Sistema'}
            {showOrigin && entry.ip && ` · IP ${entry.ip}`}
          </p>
          <ChangeList changes={entry.changes} />
        </li>
      ))}
    </ol>
  );
}
