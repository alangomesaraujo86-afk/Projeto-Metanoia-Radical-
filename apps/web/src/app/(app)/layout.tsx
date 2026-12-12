'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { AppShell } from '@/features/shell/app-shell';
import { ApiError } from '@/lib/api';
import { SessionContext, useMeQuery } from '@/lib/session';

export default function PrivateLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const me = useMeQuery();
  const signedOut = me.error instanceof ApiError && me.error.status === 401;
  const missingMfa = me.data && !me.data.twoFactorEnabled;

  useEffect(() => {
    if (signedOut) router.replace('/entrar');
    else if (missingMfa) router.replace('/ativar-mfa');
  }, [signedOut, missingMfa, router]);

  if (me.error && !signedOut) {
    return (
      <div className="grid min-h-dvh place-content-center justify-items-center gap-4 px-6 text-center">
        <p role="alert">{me.error.message}</p>
        <Button variant="secondary" onClick={() => me.refetch()}>Tentar de novo</Button>
      </div>
    );
  }
  if (!me.data || signedOut || missingMfa) return <div className="grid min-h-dvh place-content-center text-muted">Carregando…</div>;

  return (
    <SessionContext.Provider value={me.data}>
      <AppShell>{children}</AppShell>
    </SessionContext.Provider>
  );
}
