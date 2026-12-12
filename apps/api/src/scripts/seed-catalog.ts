import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { UserDirectory } from '../auth/user-directory.js';
import { ProductTypesService } from '../catalog/product-types.service.js';
import { Product } from '../catalog/product.schema.js';
import { ProductsService } from '../catalog/products.service.js';
import { createContext } from './context.js';

/** Produtos e preços da home de rdcl.com.br em 05/12/2026: [código, nome, tipo, cor, preço, promoção]. */
const PRODUCTS: [string, string, string, string, number, number?][] = [
  ['BON-MR', 'Boné Preto Metanoia Radical', 'Boné', 'Preto', 5990, 2990],
  ['BON-MR-NEW', 'New Boné Preto Metanoia Radical', 'Boné', 'Preto', 7990, 6990],
  ['CAM-MR', 'Camisa Metanoia Preta Radical', 'Camiseta', 'Preto', 6990, 4990],
  ['CAM-MR-NEW', 'New Camisa Metanoia Preta Radical', 'Camiseta', 'Preto', 6990],
  ['CAM-CAMO', 'Camisa Metanoia Radical Camuflada', 'Camiseta', 'Camuflado', 5990],
  ['CAM-CAMO-NEW', 'New Camisa Metanoia Radical Camuflada', 'Camiseta', 'Camuflado', 6990],
  ['CAM-OVER', 'Camisa Oversize Metanoia Radical', 'Camiseta', 'Preto', 10990, 8990],
  ['POL-MR', 'Camiseta Polo Metanoia Radical Unisex', 'Camiseta', 'Preto', 8990],
  ['INF-MR', 'Camiseta infantil', 'Infantil', 'Preto', 2990],
  ['BLU-CANG', 'Blusa Canguru Metanoia Radical Preta', 'Blusa e moletom', 'Preto', 14990],
  ['SUE-MR', 'New Suéter Metanoia Radical', 'Blusa e moletom', 'Preto', 12990, 11990],
  ['BLU-CAMO', 'Blusa Metanoia Radical Camuflada', 'Blusa e moletom', 'Camuflado', 13490, 11990],
  ['GAN-MR', 'Gandola Metanoia Radical Preta', 'Blusa e moletom', 'Preto', 11990],
  ['CAL-MR', 'Calça Metanoia Radical', 'Calça', 'Preto', 10990],
  ['COR-RDCL', 'Corta Vento RDCL', 'Blusa e moletom', 'Preto', 7990],
  ['KIT-TAL', 'Kit Sobrevivência - Talher', 'Kit', 'Único', 1990],
];

const app = await createContext();
try {
  const admin = (await app.get(UserDirectory).list()).find((member) => member.role === 'admin' && member.active);
  if (!admin) throw new Error('Crie o administrador primeiro: pnpm seed:admin');

  const types = await app.get(ProductTypesService).list();
  const products = app.get<Model<Product>>(getModelToken(Product.name));
  const catalog = app.get(ProductsService);
  let created = 0;

  for (const [code, name, typeName, color, salePriceCents, promo] of PRODUCTS) {
    if (await products.exists({ code })) continue;
    const type = types.find((item) => item.name === typeName);
    if (!type) throw new Error(`Tipo "${typeName}" não encontrado.`);
    await catalog.create(admin, {
      code, name, typeId: String(type._id), collectionName: 'Metanoia Radical', description: '',
      costPriceCents: 0, salePriceCents, promoPriceCents: promo ?? null,
      variants: type.sizes.map((size) => ({ size, color, minStock: 0, initialQuantity: 0 })),
    });
    created += 1;
  }
  console.log(`${created} produtos cadastrados com estoque zero.`);
} finally {
  await app.close();
}
