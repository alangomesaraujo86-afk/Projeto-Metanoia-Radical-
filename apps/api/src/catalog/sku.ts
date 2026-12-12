const compact = (text: string) =>
  text.normalize('NFD').replace(/[^A-Za-z0-9-]/g, '').toUpperCase();

export function buildSku(code: string, color: string, size: string): string {
  return [compact(code), compact(color).slice(0, 6), compact(size)].join('-');
}
