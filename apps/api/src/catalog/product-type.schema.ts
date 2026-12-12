import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'product_types', timestamps: true, versionKey: false })
export class ProductType {
  @Prop({ type: String, required: true, unique: true })
  name: string;

  @Prop({ type: [String], required: true })
  sizes: string[];
}

export const ProductTypeSchema = SchemaFactory.createForClass(ProductType);
