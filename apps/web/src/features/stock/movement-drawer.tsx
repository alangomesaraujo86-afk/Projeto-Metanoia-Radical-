'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { api } from '@/lib/api';
import { count } from '@/lib/format';
import { moneyInput, parseMoney } from '@/lib/money';
import { MOVEMENT_LABELS, type MovementType } from '@/lib/types';
import { useAction } from '@/lib/use-action';

export interface MovementTarget {
  variantId: string;
  title: string;
  quantity: number;
  priceCents: number;
}

type ManualType = Exclude<MovementType, 'reversal'>;
const TYPES: ManualType[] = ['entry', 'sale', 'gift', 'loss', 'return', 'adjustment'];

export function MovementDrawer({ target, onClose }: { target: MovementTarget; onClose: () => void }) {
  const [type, setType] = useState<ManualType>('entry');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState(moneyInput(target.priceCents));
  const [reason, setReason] = useState('');

  const amount = quantity === '' ? null : Number(quantity);
  const balance = amount === null ? null
    : type === 'adjustment' ? amount
    : type === 'entry' || type === 'return' ? target.quantity + amount
    : target.quantity - amount;
  const hasPrice = type === 'sale' || type === 'return';
  const needsReason = type === 'loss' || type === 'adjustment';

  const save = useAction(
    async () => {
      const unitPriceCents = hasPrice ? parseMoney(price) : undefined;
      if (unitPriceCents === null) throw new Error('Valor unitário inválido.');
      await api.post('/movements', { variantId: target.variantId, type, quantity: amount, unitPriceCents, reason: reason || undefined });
    },
    { success: 'Movimentação registrada.', onDone: onClose },
  );

  return (
    <Drawer title="Movimentar estoque" description={target.title} onClose={onClose}>
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
        <Field label="Tipo">
          <Select value={type} onChange={(event) => setType(event.target.value as ManualType)}>
            {TYPES.map((value) => <option key={value} value={value}>{MOVEMENT_LABELS[value]}</option>)}
          </Select>
        </Field>
        <Field label={type === 'adjustment' ? 'Quantidade contada' : 'Quantidade'}>
          <Input type="number" inputMode="numeric" min={type === 'adjustment' ? 0 : 1} step={1} required value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        </Field>
        {hasPrice && (
          <Field label={type === 'sale' ? 'Valor unitário (R$)' : 'Valor devolvido por unidade (R$)'} hint={type === 'return' ? 'Use 0 se não houve reembolso.' : undefined}>
            <Input inputMode="decimal" required value={price} onChange={(event) => setPrice(event.target.value)} />
          </Field>
        )}
        <Field label={needsReason ? 'Motivo' : 'Observação (opcional)'}>
          <Textarea maxLength={240} required={needsReason} minLength={needsReason ? 3 : undefined} value={reason} onChange={(event) => setReason(event.target.value)} />
        </Field>
        <p className="flex justify-between rounded-md bg-paper px-4 py-3" aria-live="polite">
          <span className="text-muted">Saldo: {count(target.quantity)} agora</span>
          <strong className={balance !== null && balance < 0 ? 'text-brand' : ''}>
            {balance === null ? '—' : balance < 0 ? 'Estoque insuficiente' : `${count(balance)} depois`}
          </strong>
        </p>
        <Button type="submit" pending={save.isPending} disabled={balance !== null && balance < 0}>Registrar</Button>
      </form>
    </Drawer>
  );
}
