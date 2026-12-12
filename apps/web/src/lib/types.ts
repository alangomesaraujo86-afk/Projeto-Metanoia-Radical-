export type Role = 'admin' | 'stock' | 'viewer';
export type Permission = 'read' | 'catalog:write' | 'stock:write' | 'team:manage' | 'audit:read';
export type MovementType = 'entry' | 'sale' | 'gift' | 'loss' | 'return' | 'adjustment' | 'reversal';

export const ROLE_LABELS: Record<Role, string> = { admin: 'Administrador', stock: 'Estoquista', viewer: 'Consulta' };

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  entry: 'Entrada',
  sale: 'Venda',
  gift: 'Brinde ou doação',
  loss: 'Perda ou avaria',
  return: 'Devolução',
  adjustment: 'Ajuste de contagem',
  reversal: 'Estorno',
};

export interface Me {
  id: string;
  name: string;
  email: string;
  role: Role;
  twoFactorEnabled: boolean;
  permissions: Permission[];
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ProductType {
  _id: string;
  name: string;
  sizes: string[];
}

export interface Product {
  _id: string;
  name: string;
  code: string;
  collectionName: string;
  description: string;
  costPriceCents: number;
  salePriceCents: number;
  promoPriceCents: number | null;
  status: 'active' | 'archived';
}

export interface ProductRow extends Product {
  typeName: string;
  quantity: number;
  variantCount: number;
  lowStockCount: number;
}

export interface Variant {
  _id: string;
  productId: string;
  size: string;
  color: string;
  sku: string;
  quantity: number;
  minStock: number;
  active: boolean;
}

export interface ProductDetail extends Product {
  type: ProductType | null;
  variants: Variant[];
}

export interface StockRow extends Omit<Variant, 'active'> {
  productName: string;
  salePriceCents: number;
  promoPriceCents: number | null;
}

export interface Movement {
  _id: string;
  productId: string;
  productName: string;
  sku: string;
  size: string;
  color: string;
  type: MovementType;
  delta: number;
  balanceAfter: number;
  unitPriceCents: number;
  totalCents: number;
  reason: string;
  authorName: string;
  reversedBy: string | null;
  createdAt: string;
}

export interface AuditEntry {
  _id: string;
  action: string;
  summary: string;
  actorName?: string;
  actorEmail?: string;
  ip?: string;
  changes: { field: string; before: unknown; after: unknown }[];
  createdAt: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  twoFactorEnabled: boolean;
  createdAt: string;
}

export interface Invitation {
  _id: string;
  name: string;
  email: string;
  role: Role;
  expiresAt: string;
  state: 'valid' | 'expired';
}

export interface InviteResult {
  id: string;
  sent: boolean;
  url: string;
}

export interface DashboardData {
  stock: { units: number; costCents: number; saleCents: number; products: number; lowStockCount: number };
  sales: { units: number; grossCents: number; returnsCents: number; marginCents: number };
  daily: { date: string; incoming: number; outgoing: number }[];
  topProducts: { _id: string; name: string; units: number; totalCents: number }[];
  lowStock: (Pick<Variant, 'productId' | 'sku' | 'size' | 'color' | 'quantity' | 'minStock'> & { _id: string; productName: string })[];
  recent: Movement[];
}
