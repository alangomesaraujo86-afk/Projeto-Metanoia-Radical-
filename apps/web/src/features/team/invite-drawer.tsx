'use client';

import { Copy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Field, Input, Select, formValues } from '@/components/ui/field';
import { api } from '@/lib/api';
import { ROLE_LABELS, type InviteResult } from '@/lib/types';
import { useAction } from '@/lib/use-action';

export function InviteLink({ result }: { result: InviteResult }) {
  const copy = () => navigator.clipboard.writeText(result.url).then(() => toast.success('Link copiado.'));
  return (
    <div className="grid gap-3 rounded-lg border border-line bg-paper p-4">
      <p className="font-semibold">{result.sent ? 'Convite enviado por e-mail.' : 'O e-mail não foi enviado. Copie o link e mande para a pessoa.'}</p>
      <code className="font-mono text-xs break-all">{result.url}</code>
      <Button size="sm" variant="secondary" className="justify-self-start" onClick={copy}><Copy className="size-3.5" /> Copiar link</Button>
      <p className="text-xs text-muted">Vale por 72 horas, uma única vez. Não será exibido novamente.</p>
    </div>
  );
}

export function InviteDrawer({ onClose }: { onClose: () => void }) {
  const [result, setResult] = useState<InviteResult>();
  const invite = useAction((values: Record<string, string>) => api.post<InviteResult>('/invitations', values), { onDone: setResult });

  return (
    <Drawer title="Convidar pessoa" description="Ela cria a própria senha e ativa a verificação em duas etapas." onClose={onClose}>
      {result ? <InviteLink result={result} /> : (
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); invite.mutate(formValues(e.currentTarget)); }}>
          <Field label="Nome"><Input name="name" required minLength={2} maxLength={80} autoFocus /></Field>
          <Field label="E-mail"><Input name="email" type="email" required /></Field>
          <Field label="Perfil" hint="Estoquista edita catálogo e estoque; Consulta só visualiza.">
            <Select name="role" defaultValue="stock">{Object.entries(ROLE_LABELS).map(([v, label]) => <option key={v} value={v}>{label}</option>)}</Select>
          </Field>
          <Button type="submit" pending={invite.isPending}>Enviar convite</Button>
        </form>
      )}
    </Drawer>
  );
}
