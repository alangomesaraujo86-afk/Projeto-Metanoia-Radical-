'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Input, formValues } from '@/components/ui/field';
import { PageHeader, Panel } from '@/components/ui/layout';
import { SessionsPanel } from '@/features/account/sessions-panel';
import { NewPasswordFields, readNewPassword } from '@/features/auth/new-password-fields';
import { authClient, unwrap } from '@/lib/auth-client';
import { useSession } from '@/lib/session';
import { ROLE_LABELS } from '@/lib/types';
import { useAction } from '@/lib/use-action';

export default function AccountPage() {
  const { me } = useSession();
  const [codes, setCodes] = useState<string[]>();
  const [formVersion, setFormVersion] = useState(0);

  const changePassword = useAction(
    async (values: Record<string, string>) => {
      await unwrap(authClient.changePassword({ currentPassword: values.current!, newPassword: readNewPassword(values), revokeOtherSessions: true }));
    },
    { success: 'Senha alterada.', onDone: () => setFormVersion((v) => v + 1) },
  );
  const newCodes = useAction(
    async (password: string) => (await unwrap(authClient.twoFactor.generateBackupCodes({ password }))).backupCodes,
    { onDone: setCodes },
  );

  return (
    <>
      <PageHeader title="Minha conta" description={`${me.name} · ${me.email} · ${ROLE_LABELS[me.role]}`} />
      <div className="grid gap-5">
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <Panel title="Alterar senha">
            <form key={formVersion} className="grid gap-4 p-5" onSubmit={(e) => { e.preventDefault(); changePassword.mutate(formValues(e.currentTarget)); }}>
              <Field label="Senha atual"><Input name="current" type="password" autoComplete="current-password" required /></Field>
              <NewPasswordFields />
              <Button type="submit" pending={changePassword.isPending}>Salvar</Button>
            </form>
          </Panel>
          <Panel title="Códigos de backup">
            <div className="grid gap-4 p-5">
              <p className="text-muted">A verificação em duas etapas está ativa. Gerar novos códigos invalida os anteriores.</p>
              {codes ? (
                <ul className="grid grid-cols-2 gap-1 rounded-md bg-paper p-4 font-mono text-xs">{codes.map((code) => <li key={code}>{code}</li>)}</ul>
              ) : (
                <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); newCodes.mutate(formValues(e.currentTarget).password!); }}>
                  <Field label="Confirme sua senha"><Input name="password" type="password" autoComplete="current-password" required /></Field>
                  <Button type="submit" variant="secondary" pending={newCodes.isPending}>Gerar novos códigos</Button>
                </form>
              )}
              <p className="text-xs text-muted">Trocou de celular sem os códigos? Um administrador pode redefinir a sua verificação.</p>
            </div>
          </Panel>
        </div>
        <SessionsPanel />
      </div>
    </>
  );
}
