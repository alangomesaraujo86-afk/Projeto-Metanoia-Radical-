'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Input, formValues } from '@/components/ui/field';
import { authClient, unwrap } from '@/lib/auth-client';
import { AuthStep } from './auth-step';

export function CodeStep({ onVerified, onBack }: { onVerified: () => void; onBack: () => void }) {
  const [backup, setBackup] = useState(false);
  const verify = useMutation({
    mutationFn: (code: string) =>
      backup
        ? unwrap(authClient.twoFactor.verifyBackupCode({ code }))
        : unwrap(authClient.twoFactor.verifyTotp({ code: code.replace(/\s/g, '') })),
    onSuccess: onVerified,
  });

  return (
    <AuthStep title="Verificação" description={backup ? 'Use um dos códigos de backup que você guardou. Cada um vale uma vez.' : 'Digite o código de 6 dígitos do seu aplicativo autenticador.'}>
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); verify.mutate(formValues(event.currentTarget).code!.trim()); }}>
        <Field label={backup ? 'Código de backup' : 'Código'}>
          <Input key={String(backup)} name="code" autoFocus required autoComplete="one-time-code" inputMode={backup ? 'text' : 'numeric'} className="h-12 text-center font-mono text-xl tracking-[0.3em]" />
        </Field>
        <Button type="submit" pending={verify.isPending}>Confirmar</Button>
        <div className="flex justify-between">
          <Button variant="ghost" size="sm" onClick={onBack}>Voltar</Button>
          <Button variant="ghost" size="sm" onClick={() => setBackup(!backup)}>{backup ? 'Usar o aplicativo' : 'Usar código de backup'}</Button>
        </div>
      </form>
    </AuthStep>
  );
}
