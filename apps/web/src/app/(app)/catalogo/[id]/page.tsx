'use client';

import { use } from 'react';
import { ProductView } from '@/features/catalog/product-view';

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return <ProductView id={use(params).id} />;
}
