import { MongooseModule } from '@nestjs/mongoose';
import { ProductType, ProductTypeSchema } from './product-type.schema.js';
import { Product, ProductSchema } from './product.schema.js';
import { Variant, VariantSchema } from './variant.schema.js';

export const catalogModels = MongooseModule.forFeature([
  { name: ProductType.name, schema: ProductTypeSchema },
  { name: Product.name, schema: ProductSchema },
  { name: Variant.name, schema: VariantSchema },
]);
