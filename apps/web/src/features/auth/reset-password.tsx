'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button, ButtonLink } from '@/components/ui/button';
import { formValues } from '@/components/ui/field';
import { authClient, unwrap } from '@/lib/auth-client';
import { AuthStep } from './auth-step';
import { NewPasswordFields, readNewPassword } from './new-password-fields';

export function ResetPassword() {
  const router = useRouter();
  const token = useSearchParams().get('token');
  const reset = useMutation({
    mutationFn: async (values: Record<string, string>) => unwrap(authClient.resetPassword({ token: token!, newPassword: readNewPassword(values) })),
    onSuccess: () => {
      toast.success('Senha alterada. Entre novamente.');
      router.replace('/entrar');
    },
  });

  if (!token) {
    return (
      <AuthStep title="Link inválido" description="Este link expirou ou já foi usado.">
        <ButtonLink href="/recuperar-senha">Pedir um novo</ButtonLink>
      </AuthStep>
    );
  }

  return (
    <AuthStep title="Nova senha" description="Suas sessões abertas serão encerradas.">
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); reset.mutate(formValues(event.currentTarget)); }}>
        <NewPasswordFields />
        <Button type="submit" pending={reset.isPending}>Salvar senha</Button>
      </form>
    </AuthStep>
  );
}
