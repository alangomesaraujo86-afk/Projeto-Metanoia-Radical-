import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Schema as MongooseSchema } from 'mongoose';
import { MOVEMENT_TYPES, type MovementType } from './movement-types.js';

const ObjectId = MongooseSchema.Types.ObjectId;

@Schema({ collection: 'movements', timestamps: { createdAt: true, updatedAt: false }, versionKey: false })
export class Movement {
  @Prop({ type: ObjectId, required: true, index: true })
  productId: Types.ObjectId;

  @Prop({ type: ObjectId, required: true, index: true })
  variantId: Types.ObjectId;

  // Cópia dos dados no momento do lançamento: o extrato não muda se o cadastro mudar.
  @Prop({ type: String, required: true })
  productName: string;

  @Prop({ type: String, required: true })
  sku: string;

  @Prop({ type: String, required: true })
  size: string;

  @Prop({ type: String, required: true })
  color: string;

  @Prop({ type: String, enum: MOVEMENT_TYPES, required: true })
  type: MovementType;

  @Prop({ type: Number, required: true })
  delta: number;

  @Prop({ type: Number, required: true })
  balanceBefore: number;

  @Prop({ type: Number, required: true })
  balanceAfter: number;

  @Prop({ type: Number, default: 0 })
  unitPriceCents: number;

  @Prop({ type: Number, default: 0 })
  unitCostCents: number;

  @Prop({ type: Number, default: 0 })
  totalCents: number;

  @Prop({ type: String, default: '' })
  reason: string;

  @Prop({ type: String, required: true })
  authorId: string;

  @Prop({ type: String, required: true })
  authorName: string;

  @Prop({ type: ObjectId, default: null })
  reversalOf: Types.ObjectId | null;

  @Prop({ type: ObjectId, default: null })
  reversedBy: Types.ObjectId | null;

  createdAt: Date;
}

export const MovementSchema = SchemaFactory.createForClass(Movement);
MovementSchema.index({ createdAt: -1 });
