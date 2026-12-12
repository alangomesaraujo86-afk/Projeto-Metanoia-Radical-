'use client';

import { useQuery } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Field, Input, Select, Textarea, formValues } from '@/components/ui/field';
import { Panel } from '@/components/ui/layout';
import { api } from '@/lib/api';
import type { ProductType } from '@/lib/types';
import { useAction } from '@/lib/use-action';
import { PriceFields, readPrices } from './price-fields';

type Cell = { initialQuantity: string; minStock: string };
const EMPTY_CELL: Cell = { initialQuantity: '', minStock: '' };

export function ProductForm() {
  const router = useRouter();
  const types = useQuery({ queryKey: ['types'], queryFn: () => api.get<ProductType[]>('/product-types') });
  const [typeId, setTypeId] = useState('');
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState('Preto');
  const [cells, setCells] = useState<Record<string, Cell>>({});

  const type = types.data?.find((item) => item._id === typeId);
  const colorList = [...new Set(colors.split(',').map((c) => c.trim()).filter(Boolean))];
  const rows = colorList.flatMap((color) => type?.sizes.filter((s) => sizes.includes(s)).map((size) => ({ color, size, key: `${color}|${size}` })) ?? []);

  const selectType = (id: string) => {
    setTypeId(id);
    const next = types.data?.find((item) => item._id === id);
    setSizes(next?.sizes.length === 1 ? next.sizes : []);
  };
  const edit = (key: string, field: keyof Cell, value: string) =>
    setCells((all) => ({ ...all, [key]: { ...(all[key] ?? EMPTY_CELL), [field]: value } }));

  const create = useAction(
    async (values: Record<string, string>) => {
      if (!rows.length) throw new Error('Escolha ao menos um tamanho e uma cor.');
      const { name, code, collectionName, description } = values;
      return api.post<{ id: string }>('/products', {
        name, code, typeId, collectionName, description, ...readPrices(values),
        variants: rows.map(({ color, size, key }) => ({ color, size, initialQuantity: Number(cells[key]?.initialQuantity || 0), minStock: Number(cells[key]?.minStock || 0) })),
      });
    },
    { success: 'Produto cadastrado.', onDone: ({ id }) => router.push(`/catalogo/${id}`) },
  );

  return (
    <form className="grid gap-5" onSubmit={(event) => { event.preventDefault(); create.mutate(formValues(event.currentTarget)); }}>
      <Panel title="Dados do produto">
        <div className="grid gap-4 p-5">
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <Field label="Nome"><Input name="name" required minLength={2} maxLength={120} placeholder="Camisa Metanoia Preta Radical" /></Field>
            <Field label="Código" hint="Letras, números e hífen"><Input name="code" required pattern="[A-Za-z0-9\-]{2,24}" placeholder="CAM-MR" className="font-mono uppercase" /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tipo">
              <Select required value={typeId} onChange={(e) => selectType(e.target.value)}>
                <option value="" disabled>Selecione</option>
                {types.data?.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
              </Select>
            </Field>
            <Field label="Coleção" hint="Opcional"><Input name="collectionName" maxLength={60} placeholder="Metanoia Radical" /></Field>
          </div>
          <Field label="Descrição" hint="Opcional"><Textarea name="description" maxLength={1000} /></Field>
          <PriceFields />
        </div>
      </Panel>

      <Panel title="Grade e estoque inicial">
        <div className="grid gap-4 p-5">
          {!type ? <p className="text-muted">Escolha o tipo para ver os tamanhos.</p> : (
            <>
              <fieldset>
                <legend className="mb-2 text-xs font-semibold">Tamanhos</legend>
                <div className="flex flex-wrap gap-2">
                  {type.sizes.map((size) => {
                    const selected = sizes.includes(size);
                    return (
                      <button key={size} type="button" aria-pressed={selected} onClick={() => setSizes(selected ? sizes.filter((s) => s !== size) : [...sizes, size])}
                        className={clsx('h-10 min-w-12 rounded-md border px-3 font-semibold transition active:scale-95', selected ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink/40')}>
                        {size}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <Field label="Cores" hint="Separe por vírgula. Ex.: Preto, Camuflado" className="max-w-md"><Input value={colors} onChange={(e) => setColors(e.target.value)} /></Field>
            </>
          )}
          {rows.length > 0 && (
            <div className="overflow-x-auto rounded-md border border-line">
              <table className="w-full text-left">
                <thead><tr className="border-b border-line bg-paper text-xs text-muted"><th className="px-3 py-2">Cor</th><th className="px-3 py-2">Tamanho</th><th className="px-3 py-2">Estoque inicial</th><th className="px-3 py-2">Estoque mínimo</th></tr></thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {rows.map(({ color, size, key }) => (
                      <motion.tr key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-line/70 last:border-0">
                        <td className="px-3 py-2">{color}</td>
                        <td className="px-3 py-2 font-semibold">{size}</td>
                        {(['initialQuantity', 'minStock'] as const).map((field) => (
                          <td key={field} className="px-3 py-2">
                            <Input type="number" min={0} step={1} placeholder="0" className="h-8 w-28" aria-label={`${field === 'minStock' ? 'Mínimo' : 'Inicial'} ${color} ${size}`}
                              value={cells[key]?.[field] ?? ''} onChange={(e) => edit(key, field, e.target.value)} />
                          </td>
                        ))}
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Panel>

      <div className="flex justify-end gap-2">
        <ButtonLink href="/catalogo" variant="ghost">Cancelar</ButtonLink>
        <Button type="submit" pending={create.isPending}>Cadastrar produto</Button>
      </div>
    </form>
  );
}
