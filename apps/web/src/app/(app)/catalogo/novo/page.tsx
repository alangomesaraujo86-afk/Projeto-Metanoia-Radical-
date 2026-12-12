'use client';

import { PageHeader } from '@/components/ui/layout';
import { ProductForm } from '@/features/catalog/product-form';
import { useSession } from '@/lib/session';

export default function NewProductPage() {
  const { can } = useSession();
  if (!can('catalog:write')) return <p role="alert">Seu perfil não permite cadastrar produtos.</p>;
  return (
    <>
      <PageHeader title="Novo produto" description="Os tamanhos vêm da grade do tipo escolhido." />
      <ProductForm />
    </>
  );
}
