import { describe, expect, it } from 'vitest';
import { can } from './permissions.js';

describe('permissões por perfil', () => {
  it('administrador gerencia equipe e auditoria', () => {
    expect(can('admin', 'team:manage')).toBe(true);
    expect(can('admin', 'audit:read')).toBe(true);
  });
  it('estoquista opera catálogo e estoque, mas não a equipe', () => {
    expect(can('stock', 'catalog:write')).toBe(true);
    expect(can('stock', 'stock:write')).toBe(true);
    expect(can('stock', 'team:manage')).toBe(false);
    expect(can('stock', 'audit:read')).toBe(false);
  });
  it('consulta apenas lê', () => {
    expect(can('viewer', 'read')).toBe(true);
    expect(can('viewer', 'catalog:write')).toBe(false);
    expect(can('viewer', 'stock:write')).toBe(false);
  });
  it('perfil desconhecido não pode nada', () => {
    expect(can('root' as never, 'read')).toBe(false);
  });
});
