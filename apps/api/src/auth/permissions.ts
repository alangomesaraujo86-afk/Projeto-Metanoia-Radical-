export const ROLES = ['admin', 'stock', 'viewer'] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  stock: 'Estoquista',
  viewer: 'Consulta',
};

export type Permission = 'read' | 'catalog:write' | 'stock:write' | 'team:manage' | 'audit:read';

const GRANTS: Record<Role, readonly Permission[]> = {
  admin: ['read', 'catalog:write', 'stock:write', 'team:manage', 'audit:read'],
  stock: ['read', 'catalog:write', 'stock:write'],
  viewer: ['read'],
};

export function can(role: Role, permission: Permission): boolean {
  return GRANTS[role]?.includes(permission) ?? false;
}
