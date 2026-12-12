'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Field, Input, formValues } from '@/components/ui/field';
import { api } from '@/lib/api';
import type { ProductType } from '@/lib/types';
import { useAction } from '@/lib/use-action';

export function TypesDrawer({ onClose }: { onClose: () => void }) {
  const types = useQuery({ queryKey: ['types'], queryFn: () => api.get<ProductType[]>('/product-types') });
  const [editing, setEditing] = useState<ProductType>();
  const [version, setVersion] = useState(0);
  const save = useAction(
    ({ name, sizes }: Record<string, string>) => {
      const body = { name, sizes: sizes!.split(',').map((s) => s.trim()).filter(Boolean) };
      return editing ? api.put(`/product-types/${editing._id}`, body) : api.post('/product-types', body);
    },
    {
      success: 'Tipo salvo.',
      onDone: () => {
        setEditing(undefined);
        setVersion((current) => current + 1);
      },
    },
  );

  return (
    <Drawer title="Tipos e grades" description="Cada tipo define os tamanhos disponíveis." onClose={onClose}>
      <form key={`${editing?._id}-${version}`} className="grid gap-4 rounded-lg border border-line bg-paper p-4" onSubmit={(e) => { e.preventDefault(); save.mutate(formValues(e.currentTarget)); }}>
        <Field label={editing ? 'Editar tipo' : 'Novo tipo'}><Input name="name" required minLength={2} maxLength={40} defaultValue={editing?.name} placeholder="Caneca" /></Field>
        <Field label="Tamanhos" hint="Separados por vírgula, na ordem desejada"><Input name="sizes" required defaultValue={editing?.sizes.join(', ')} placeholder="300 ml, 450 ml" /></Field>
        <div className="flex gap-2">
          <Button type="submit" size="sm" pending={save.isPending}>Salvar</Button>
          {editing && <Button size="sm" variant="ghost" onClick={() => setEditing(undefined)}>Cancelar</Button>}
        </div>
      </form>
      <ul className="mt-4 divide-y divide-line">
        {types.data?.map((type) => (
          <li key={type._id} className="flex items-center justify-between gap-3 py-3">
            <div><p className="font-semibold">{type.name}</p><p className="text-xs text-muted">{type.sizes.join(' · ')}</p></div>
            <Button size="sm" variant="ghost" onClick={() => setEditing(type)}>Editar</Button>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}
