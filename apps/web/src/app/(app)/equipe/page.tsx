'use client';

import { useQuery } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Drawer } from '@/components/ui/drawer';
import { Select } from '@/components/ui/field';
import { Badge, PageHeader, Panel } from '@/components/ui/layout';
import { DataTable } from '@/components/ui/table';
import { InviteDrawer, InviteLink } from '@/features/team/invite-drawer';
import { api } from '@/lib/api';
import { when } from '@/lib/format';
import { useSession } from '@/lib/session';
import { ROLE_LABELS, type Invitation, type InviteResult, type Member, type Role } from '@/lib/types';
import { useAction } from '@/lib/use-action';

export default function TeamPage() {
  const { me, can } = useSession();
  const allowed = can('team:manage');
  const [inviting, setInviting] = useState(false);
  const [resent, setResent] = useState<InviteResult>();
  const members = useQuery({ queryKey: ['members'], queryFn: () => api.get<Member[]>('/users'), enabled: allowed });
  const invitations = useQuery({ queryKey: ['invitations'], queryFn: () => api.get<Invitation[]>('/invitations'), enabled: allowed });

  const update = useAction(({ id, ...body }: { id: string; role?: Role; active?: boolean }) => api.patch(`/users/${id}`, body), { success: 'Acesso atualizado.' });
  const resetMfa = useAction((id: string) => api.post(`/users/${id}/reset-mfa`), { success: 'Verificação redefinida. A pessoa vai ativar de novo no próximo acesso.' });
  const resend = useAction((id: string) => api.post<InviteResult>(`/invitations/${id}/resend`), { onDone: setResent });
  const revoke = useAction((id: string) => api.delete(`/invitations/${id}`), { success: 'Convite revogado.' });

  if (!allowed) return <p role="alert">Seu perfil não permite gerenciar a equipe.</p>;

  return (
    <>
      <PageHeader title="Equipe" description="Quem pode acessar o inventário e o que cada pessoa faz." actions={<Button onClick={() => setInviting(true)}><UserPlus className="size-4" /> Convidar</Button>} />
      <div className="grid gap-5">
        <Panel title="Usuários">
          <DataTable<Member> rows={members.data} error={members.error} rowKey={(m) => m.id} empty="Nenhum usuário."
            columns={[
              { header: 'Pessoa', cell: (m) => <div><p className="font-semibold">{m.name}{m.id === me.id && <span className="font-normal text-muted"> (você)</span>}</p><p className="text-xs text-muted">{m.email}</p></div> },
              { header: 'Perfil', cell: (m) => (
                <Select aria-label={`Perfil de ${m.name}`} value={m.role} disabled={m.id === me.id || update.isPending} onChange={(e) => update.mutate({ id: m.id, role: e.target.value as Role })} className="h-8 w-40">
                  {Object.entries(ROLE_LABELS).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                </Select>
              ) },
              { header: 'Verificação', cell: (m) => m.twoFactorEnabled ? <Badge tone="ok">Ativa</Badge> : <Badge tone="warn">Pendente</Badge> },
              { header: 'Acesso', cell: (m) => m.active ? <Badge tone="ok">Liberado</Badge> : <Badge tone="bad">Desativado</Badge> },
              { header: '', align: 'right', cell: (m) => m.id !== me.id && (
                <div className="flex justify-end gap-1">
                  {m.twoFactorEnabled && <ConfirmButton label="Redefinir verificação" onConfirm={() => resetMfa.mutate(m.id)} />}
                  <ConfirmButton label={m.active ? 'Desativar' : 'Reativar'} onConfirm={() => update.mutate({ id: m.id, active: !m.active })} />
                </div>
              ) },
            ]} />
        </Panel>
        <Panel title="Convites pendentes">
          <DataTable<Invitation> rows={invitations.data} error={invitations.error} rowKey={(i) => i._id} empty="Nenhum convite aguardando."
            columns={[
              { header: 'Pessoa', cell: (i) => <div><p className="font-semibold">{i.name}</p><p className="text-xs text-muted">{i.email}</p></div> },
              { header: 'Perfil', cell: (i) => ROLE_LABELS[i.role] },
              { header: 'Validade', cell: (i) => i.state === 'valid' ? `até ${when(i.expiresAt)}` : <Badge tone="bad">Expirado</Badge> },
              { header: '', align: 'right', cell: (i) => (
                <div className="flex justify-end gap-1">
                  <Button size="sm" variant="secondary" onClick={() => resend.mutate(i._id)}>Reenviar</Button>
                  <ConfirmButton label="Revogar" onConfirm={() => revoke.mutate(i._id)} />
                </div>
              ) },
            ]} />
        </Panel>
      </div>
      {inviting && <InviteDrawer onClose={() => setInviting(false)} />}
      {resent && <Drawer title="Novo link gerado" description="O link anterior deixou de valer." onClose={() => setResent(undefined)}><InviteLink result={resent} /></Drawer>}
    </>
  );
}
