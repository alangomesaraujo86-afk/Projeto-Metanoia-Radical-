import { describe, expect, it } from 'vitest';
import { buildSku } from './sku.js';

describe('buildSku', () => {
  it('combina código, cor e tamanho sem acentos ou espaços', () => {
    expect(buildSku('cam-01', 'Camuflado', 'GG')).toBe('CAM-01-CAMUFL-GG');
    expect(buildSku('CAN', 'Preto fosco', '300 ml')).toBe('CAN-PRETOF-300ML');
    expect(buildSku('X', 'Único', 'Único')).toBe('X-UNICO-UNICO');
  });
});
