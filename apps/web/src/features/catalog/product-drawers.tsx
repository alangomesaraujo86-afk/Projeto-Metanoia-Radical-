'use client';

import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Field, Input, Select, Textarea, formValues } from '@/components/ui/field';
import { api } from '@/lib/api';
import type { ProductDetail, Variant } from '@/lib/types';
import { useAction } from '@/lib/use-action';
import { PriceFields, readPrices } from './price-fields';

export function EditProductDrawer({ product, onClose }: { product: ProductDetail; onClose: () => void }) {
  const save = useAction(
    async (values: Record<string, string>) => {
      const { name, collectionName, description } = values;
      await api.patch(`/products/${product._id}`, { name, collectionName, description, ...readPrices(values) });
    },
    { success: 'Produto atualizado.', onDone: onClose },
  );
  return (
    <Drawer title="Editar produto" description={product.code} onClose={onClose}>
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); save.mutate(formValues(e.currentTarget)); }}>
        <Field label="Nome"><Input name="name" required minLength={2} maxLength={120} defaultValue={product.name} /></Field>
        <Field label="Coleção"><Input name="collectionName" maxLength={60} defaultValue={product.collectionName} /></Field>
        <Field label="Descrição"><Textarea name="description" maxLength={1000} defaultValue={product.description} /></Field>
        <PriceFields product={product} />
        <Button type="submit" pending={save.isPending}>Salvar alterações</Button>
      </form>
    </Drawer>
  );
}

export function VariantDrawer({ product, variant, onClose }: { product: ProductDetail; variant?: Variant; onClose: () => void }) {
  const save = useAction(
    async ({ size, color, sku, minStock, initialQuantity, active }: Record<string, string>) => {
      if (variant) await api.patch(`/variants/${variant._id}`, { color, sku, minStock: Number(minStock), active: active === 'true' });
      else await api.post(`/products/${product._id}/variants`, { size, color, sku: sku || undefined, minStock: Number(minStock || 0), initialQuantity: Number(initialQuantity || 0) });
    },
    { success: 'Variação salva.', onDone: onClose },
  );
  return (
    <Drawer title={variant ? 'Editar variação' : 'Nova variação'} description={product.name} onClose={onClose}>
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); save.mutate(formValues(e.currentTarget)); }}>
        {!variant && (
          <Field label="Tamanho">
            <Select name="size" required defaultValue="">
              <option value="" disabled>Selecione</option>
              {product.type?.sizes.map((size) => <option key={size}>{size}</option>)}
            </Select>
          </Field>
        )}
        <Field label="Cor"><Input name="color" required maxLength={40} defaultValue={variant?.color} /></Field>
        <Field label="SKU" hint={variant ? undefined : 'Deixe vazio para gerar automaticamente'}><Input name="sku" required={Boolean(variant)} maxLength={40} defaultValue={variant?.sku} className="font-mono uppercase" /></Field>
        <Field label="Estoque mínimo"><Input name="minStock" type="number" min={0} step={1} defaultValue={variant?.minStock ?? 0} /></Field>
        {variant ? (
          <Field label="Situação" hint="Só é possível desativar com estoque zerado">
            <Select name="active" defaultValue={String(variant.active)}><option value="true">Ativa</option><option value="false">Desativada</option></Select>
          </Field>
        ) : (
          <Field label="Estoque inicial"><Input name="initialQuantity" type="number" min={0} step={1} defaultValue={0} /></Field>
        )}
        <Button type="submit" pending={save.isPending}>Salvar</Button>
      </form>
    </Drawer>
  );
}
