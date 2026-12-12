import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { Variant } from '../catalog/variant.schema.js';
import { TIME_ZONE, dateRange } from '../common/date-range.js';
import { Movement } from '../inventory/movement.schema.js';
import { periodDays } from './period.js';

const activeVariants = [
  { $match: { active: true } },
  { $lookup: { from: 'products', localField: 'productId', foreignField: '_id', as: 'product' } },
  { $unwind: '$product' as const },
  { $match: { 'product.status': 'active' } },
];

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Variant.name) private readonly variants: Model<Variant>,
    @InjectModel(Movement.name) private readonly movements: Model<Movement>,
  ) {}

  async summary(length: number) {
    const days = periodDays(length);
    // Estornos e movimentações estornadas se anulam e ficam fora dos indicadores.
    const effective = { createdAt: dateRange(days[0], days.at(-1)), reversedBy: null, type: { $ne: 'reversal' } };

    const [[stock], lowStock, sales, daily, topProducts, recent] = await Promise.all([
      this.variants.aggregate([
        ...activeVariants,
        {
          $group: {
            _id: null,
            units: { $sum: '$quantity' },
            costCents: { $sum: { $multiply: ['$quantity', '$product.costPriceCents'] } },
            saleCents: { $sum: { $multiply: ['$quantity', { $ifNull: ['$product.promoPriceCents', '$product.salePriceCents'] }] } },
            products: { $addToSet: '$productId' },
            lowStock: { $sum: { $cond: [{ $lte: ['$quantity', '$minStock'] }, 1, 0] } },
          },
        },
      ]),
      this.variants.aggregate([
        ...activeVariants,
        { $match: { $expr: { $lte: ['$quantity', '$minStock'] } } },
        { $sort: { quantity: 1 } },
        { $limit: 8 },
        { $project: { productId: 1, sku: 1, size: 1, color: 1, quantity: 1, minStock: 1, productName: '$product.name' } },
      ]),
      this.movements.aggregate([
        { $match: { ...effective, type: { $in: ['sale', 'return'] } } },
        {
          $group: {
            _id: '$type',
            totalCents: { $sum: '$totalCents' },
            costCents: { $sum: { $multiply: ['$unitCostCents', { $abs: '$delta' }] } },
            units: { $sum: { $abs: '$delta' } },
          },
        },
      ]),
      this.movements.aggregate([
        { $match: effective },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TIME_ZONE } },
            incoming: { $sum: { $max: ['$delta', 0] } },
            outgoing: { $sum: { $max: [{ $multiply: ['$delta', -1] }, 0] } },
          },
        },
      ]),
      this.movements.aggregate([
        { $match: { ...effective, type: 'sale' } },
        { $group: { _id: '$productId', name: { $last: '$productName' }, units: { $sum: { $abs: '$delta' } }, totalCents: { $sum: '$totalCents' } } },
        { $sort: { units: -1 } },
        { $limit: 5 },
      ]),
      this.movements.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);

    const sold = sales.find((row) => row._id === 'sale');
    const returned = sales.find((row) => row._id === 'return');
    const byDay = new Map(daily.map((row) => [row._id, row]));

    return {
      stock: {
        units: stock?.units ?? 0,
        costCents: stock?.costCents ?? 0,
        saleCents: stock?.saleCents ?? 0,
        products: stock?.products.length ?? 0,
        lowStockCount: stock?.lowStock ?? 0,
      },
      sales: {
        units: sold?.units ?? 0,
        grossCents: sold?.totalCents ?? 0,
        returnsCents: returned?.totalCents ?? 0,
        marginCents: (sold?.totalCents ?? 0) - (sold?.costCents ?? 0),
      },
      daily: days.map((date) => ({ date, incoming: byDay.get(date)?.incoming ?? 0, outgoing: byDay.get(date)?.outgoing ?? 0 })),
      topProducts,
      lowStock,
      recent,
    };
  }
}
