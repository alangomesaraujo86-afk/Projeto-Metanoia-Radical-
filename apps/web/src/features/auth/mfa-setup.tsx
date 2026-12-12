'use client';

import { useMutation } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input, formValues } from '@/components/ui/field';
import { authClient, unwrap } from '@/lib/auth-client';
import { AuthStep } from './auth-step';

interface Enrollment {
  totpURI: string;
  backupCodes: string[];
}

export function MfaSetup({ onDone }: { onDone: () => void }) {
  const [enrollment, setEnrollment] = useState<Enrollment>();
  const start = useMutation({
    mutationFn: async (password: string) => (await unwrap(authClient.twoFactor.enable({ password }))) as Enrollment,
    onSuccess: setEnrollment,
  });
  const confirm = useMutation({
    mutationFn: (code: string) => unwrap(authClient.twoFactor.verifyTotp({ code: code.replace(/\s/g, '') })),
    onSuccess: onDone,
  });

  if (!enrollment) {
    return (
      <AuthStep title="Proteja sua conta" description="A verificação em duas etapas é obrigatória. Tenha em mãos um aplicativo como Google Authenticator, Microsoft Authenticator ou 1Password.">
        <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); start.mutate(formValues(event.currentTarget).password!); }}>
          <Field label="Confirme sua senha"><Input name="password" type="password" autoComplete="current-password" required autoFocus /></Field>
          <Button type="submit" pending={start.isPending}>Continuar</Button>
        </form>
      </AuthStep>
    );
  }

  const secret = new URL(enrollment.totpURI).searchParams.get('secret');
  const copy = () => navigator.clipboard.writeText(enrollment.backupCodes.join('\n')).then(() => toast.success('Códigos copiados.'));

  return (
    <AuthStep title="Escaneie o código" description="Abra o aplicativo autenticador, adicione uma conta e aponte para o QR Code.">
      <div className="grid gap-5">
        <div className="justify-self-center rounded-lg border border-line bg-surface p-4"><QRCodeSVG value={enrollment.totpURI} size={176} /></div>
        <p className="text-center text-xs text-muted">Sem câmera? Digite a chave: <code className="font-mono break-all text-ink">{secret}</code></p>
        <div className="rounded-lg border border-warn/30 bg-warn-soft p-4">
          <p className="text-xs font-semibold text-warn">Guarde os códigos de backup. Eles não serão exibidos de novo.</p>
          <ul className="mt-3 grid grid-cols-2 gap-1 font-mono text-xs">{enrollment.backupCodes.map((code) => <li key={code}>{code}</li>)}</ul>
          <Button variant="secondary" size="sm" className="mt-3" onClick={copy}><Copy className="size-3.5" /> Copiar</Button>
        </div>
        <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); confirm.mutate(formValues(event.currentTarget).code!); }}>
          <Field label="Código gerado pelo aplicativo"><Input name="code" inputMode="numeric" autoComplete="one-time-code" required className="h-12 text-center font-mono text-xl tracking-[0.3em]" /></Field>
          <Button type="submit" pending={confirm.isPending}>Ativar e entrar</Button>
        </form>
      </div>
    </AuthStep>
  );
}
