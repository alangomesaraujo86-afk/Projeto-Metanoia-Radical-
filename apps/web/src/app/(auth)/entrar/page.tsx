'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Input, formValues } from '@/components/ui/field';
import { AuthStep } from '@/features/auth/auth-step';
import { CodeStep } from '@/features/auth/code-step';
import { authClient, unwrap } from '@/lib/auth-client';

export default function SignInPage() {
  const router = useRouter();
  const queries = useQueryClient();
  const [needsCode, setNeedsCode] = useState(false);

  const enter = () => {
    queries.clear();
    router.replace('/');
  };

  const signIn = useMutation({
    mutationFn: ({ email, password }: Record<string, string>) => unwrap(authClient.signIn.email({ email: email!, password: password! })),
    onSuccess: (data) => ('twoFactorRedirect' in data && data.twoFactorRedirect ? setNeedsCode(true) : enter()),
  });

  if (needsCode) return <CodeStep onVerified={enter} onBack={() => setNeedsCode(false)} />;

  return (
    <AuthStep title="Entrar" description="Use o e-mail e a senha da sua conta.">
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); signIn.mutate(formValues(event.currentTarget)); }}>
        <Field label="E-mail"><Input name="email" type="email" autoComplete="email" required autoFocus /></Field>
        <Field label="Senha"><Input name="password" type="password" autoComplete="current-password" required /></Field>
        <Button type="submit" pending={signIn.isPending} className="mt-2">Entrar</Button>
        <Link href="/recuperar-senha" className="justify-self-center text-xs font-semibold text-muted hover:text-ink">Esqueci minha senha</Link>
      </form>
    </AuthStep>
  );
}
