'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MfaSetup } from '@/features/auth/mfa-setup';
import { authClient } from '@/lib/auth-client';
import { useMeQuery } from '@/lib/session';

export default function EnableMfaPage() {
  const router = useRouter();
  const queries = useQueryClient();
  const me = useMeQuery();

  useEffect(() => {
    if (me.isError) router.replace('/entrar');
    else if (me.data?.twoFactorEnabled) router.replace('/');
  }, [me.isError, me.data, router]);

  if (!me.data) return <p className="text-muted">Carregando…</p>;

  const leave = async (to: string) => {
    queries.clear();
    router.replace(to);
  };

  return (
    <>
      <MfaSetup onDone={() => leave('/')} />
      <Button variant="ghost" size="sm" className="mt-6" onClick={() => authClient.signOut().then(() => leave('/entrar'))}>Sair</Button>
    </>
  );
}
