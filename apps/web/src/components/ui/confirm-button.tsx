'use client';

import { useEffect, useState } from 'react';
import { Button } from './button';

/** Pede um segundo clique antes de executar. */
export function ConfirmButton({ label, confirmLabel = 'Confirmar?', onConfirm, pending }: { label: string; confirmLabel?: string; onConfirm: () => void; pending?: boolean }) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <Button
      size="sm"
      variant={armed ? 'danger' : 'ghost'}
      pending={pending}
      onClick={() => {
        if (armed) onConfirm();
        setArmed(!armed);
      }}
    >
      {armed ? confirmLabel : label}
    </Button>
  );
}
