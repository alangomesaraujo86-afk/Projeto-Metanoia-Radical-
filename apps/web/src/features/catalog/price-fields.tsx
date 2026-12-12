import { Field, Input } from '@/components/ui/field';
import { moneyInput, parseMoney } from '@/lib/money';
import type { Product } from '@/lib/types';

export function PriceFields({ product }: { product?: Product }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Field label="Custo (R$)"><Input name="cost" inputMode="decimal" required defaultValue={moneyInput(product?.costPriceCents)} placeholder="0,00" /></Field>
      <Field label="Venda (R$)"><Input name="sale" inputMode="decimal" required defaultValue={moneyInput(product?.salePriceCents)} placeholder="0,00" /></Field>
      <Field label="Promocional (R$)" hint="Opcional"><Input name="promo" inputMode="decimal" defaultValue={moneyInput(product?.promoPriceCents)} /></Field>
    </div>
  );
}

export function readPrices({ cost, sale, promo }: Record<string, string>) {
  const required = (text: string | undefined, label: string) => {
    const cents = parseMoney(text ?? '');
    if (cents === null) throw new Error(`Informe um valor válido em ${label}.`);
    return cents;
  };
  return {
    costPriceCents: required(cost, 'Custo'),
    salePriceCents: required(sale, 'Venda'),
    promoPriceCents: promo?.trim() ? required(promo, 'Promocional') : null,
  };
}
