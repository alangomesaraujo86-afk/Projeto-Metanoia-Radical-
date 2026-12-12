'use client';

import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge, Panel } from '@/components/ui/layout';
import { authClient, unwrap } from '@/lib/auth-client';
import { when } from '@/lib/format';
import { useAction } from '@/lib/use-action';

export function SessionsPanel() {
  const current = authClient.useSession();
  const sessions = useQuery({ queryKey: ['sessions'], queryFn: () => unwrap(authClient.listSessions()) });
  const revoke = useAction((token: string) => unwrap(authClient.revokeSession({ token })), { success: 'Sessão encerrada.' });
  const revokeOthers = useAction(() => unwrap(authClient.revokeOtherSessions()), { success: 'Outras sessões encerradas.' });

  return (
    <Panel title="Sessões abertas" actions={<Button size="sm" variant="secondary" pending={revokeOthers.isPending} onClick={() => revokeOthers.mutate()}>Encerrar as outras</Button>}>
      <ul className="divide-y divide-line/70">
        {sessions.data?.map((session) => (
          <li key={session.id} className="flex items-center justify-between gap-4 px-5 py-3">
            <div className="min-w-0">
              <p className="truncate">{session.userAgent ?? 'Dispositivo desconhecido'}</p>
              <p className="text-xs text-muted">Desde {when(new Date(session.createdAt).toISOString())}{session.ipAddress && ` · IP ${session.ipAddress}`}</p>
            </div>
            {session.token === current.data?.session.token
              ? <Badge tone="ok">Esta</Badge>
              : <Button size="sm" variant="ghost" onClick={() => revoke.mutate(session.token)}>Encerrar</Button>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
