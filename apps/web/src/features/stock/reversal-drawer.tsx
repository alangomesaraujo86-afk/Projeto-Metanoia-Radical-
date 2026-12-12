'use client';

import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Field, Textarea, formValues } from '@/components/ui/field';
import { api } from '@/lib/api';
import { signed } from '@/lib/format';
import { MOVEMENT_LABELS, type Movement } from '@/lib/types';
import { useAction } from '@/lib/use-action';

export function ReversalDrawer({ movement, onClose }: { movement: Movement; onClose: () => void }) {
  const reverse = useAction((reason: string) => api.post(`/movements/${movement._id}/reverse`, { reason }), { success: 'Estorno registrado.', onDone: onClose });
  return (
    <Drawer title="Estornar lançamento" description={`${MOVEMENT_LABELS[movement.type]} de ${movement.productName} (${signed(movement.delta)} un.)`} onClose={onClose}>
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); reverse.mutate(formValues(event.currentTarget).reason!); }}>
        <p className="text-muted">Um lançamento contrário será criado. O original continua no extrato, marcado como estornado.</p>
        <Field label="Motivo"><Textarea name="reason" minLength={3} maxLength={240} required autoFocus /></Field>
        <Button type="submit" pending={reverse.isPending}>Confirmar estorno</Button>
      </form>
    </Drawer>
  );
}
