'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button, ButtonLink } from '@/components/ui/button';
import { formValues } from '@/components/ui/field';
import { api } from '@/lib/api';
import { ROLE_LABELS, type Role } from '@/lib/types';
import { AuthStep } from './auth-step';
import { NewPasswordFields, readNewPassword } from './new-password-fields';

export function AcceptInvitation({ token }: { token: string }) {
  const router = useRouter();
  const invitation = useQuery({
    queryKey: ['invitation', token],
    queryFn: () => api.post<{ name: string; email: string; role: Role }>('/public/invitations/lookup', { token }),
  });
  const accept = useMutation({
    mutationFn: async (values: Record<string, string>) => api.post('/public/invitations/accept', { token, password: readNewPassword(values) }),
    onSuccess: () => {
      toast.success('Conta criada. Entre com a sua senha.');
      router.replace('/entrar');
    },
  });

  if (invitation.isPending) return <p className="text-muted">Conferindo o convite…</p>;
  if (invitation.isError) {
    return (
      <AuthStep title="Convite indisponível" description={invitation.error.message}>
        <ButtonLink href="/entrar" variant="secondary">Ir para o login</ButtonLink>
      </AuthStep>
    );
  }

  const { name, email, role } = invitation.data;
  return (
    <AuthStep title="Bem-vindo à equipe" description={<>{name}, seu acesso será criado para <strong className="text-ink">{email}</strong> com o perfil {ROLE_LABELS[role]}.</>}>
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); accept.mutate(formValues(event.currentTarget)); }}>
        <NewPasswordFields />
        <Button type="submit" pending={accept.isPending}>Criar conta</Button>
      </form>
    </AuthStep>
  );
}
