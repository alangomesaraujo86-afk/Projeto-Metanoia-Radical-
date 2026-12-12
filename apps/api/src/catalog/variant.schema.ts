import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Schema as MongooseSchema } from 'mongoose';

@Schema({ collection: 'variants', timestamps: true, versionKey: false })
export class Variant {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Product', required: true, index: true })
  productId: Types.ObjectId;

  @Prop({ type: String, required: true })
  size: string;

  @Prop({ type: String, required: true })
  color: string;

  @Prop({ type: String, required: true, unique: true })
  sku: string;

  /** Alterado somente pelo StockLedger. */
  @Prop({ type: Number, default: 0, min: 0 })
  quantity: number;

  @Prop({ type: Number, default: 0, min: 0 })
  minStock: number;

  @Prop({ type: Boolean, default: true })
  active: boolean;
}

export const VariantSchema = SchemaFactory.createForClass(Variant);
VariantSchema.index({ productId: 1, size: 1, color: 1 }, { unique: true });
