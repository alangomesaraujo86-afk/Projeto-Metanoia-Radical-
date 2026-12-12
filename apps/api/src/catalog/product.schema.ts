import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Schema as MongooseSchema } from 'mongoose';

export type ProductStatus = 'active' | 'archived';

@Schema({ collection: 'products', timestamps: true, versionKey: false })
export class Product {
  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true, unique: true })
  code: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'ProductType', required: true, index: true })
  typeId: Types.ObjectId;

  @Prop({ type: String, default: '' })
  collectionName: string;

  @Prop({ type: String, default: '' })
  description: string;

  @Prop({ type: Number, required: true })
  costPriceCents: number;

  @Prop({ type: Number, required: true })
  salePriceCents: number;

  @Prop({ type: Number, default: null })
  promoPriceCents: number | null;

  @Prop({ type: String, enum: ['active', 'archived'], default: 'active', index: true })
  status: ProductStatus;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
