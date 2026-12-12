'use client';

import { useMutation } from '@tanstack/react-query';
import { Button, ButtonLink } from '@/components/ui/button';
import { Field, Input, formValues } from '@/components/ui/field';
import { AuthStep } from '@/features/auth/auth-step';
import { authClient, unwrap } from '@/lib/auth-client';

export default function ForgotPasswordPage() {
  const send = useMutation({
    mutationFn: (email: string) => unwrap(authClient.requestPasswordReset({ email, redirectTo: '/redefinir-senha' })),
  });

  if (send.isSuccess) {
    return (
      <AuthStep title="Confira seu e-mail" description="Se existir uma conta com esse endereço, o link para definir uma nova senha chega em instantes.">
        <ButtonLink href="/entrar" variant="secondary">Voltar ao login</ButtonLink>
      </AuthStep>
    );
  }

  return (
    <AuthStep title="Recuperar senha" description="Informe o e-mail da sua conta.">
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); send.mutate(formValues(event.currentTarget).email!); }}>
        <Field label="E-mail"><Input name="email" type="email" autoComplete="email" required autoFocus /></Field>
        <Button type="submit" pending={send.isPending}>Enviar link</Button>
        <ButtonLink href="/entrar" variant="ghost" size="sm" className="justify-self-center">Voltar</ButtonLink>
      </form>
    </AuthStep>
  );
}
