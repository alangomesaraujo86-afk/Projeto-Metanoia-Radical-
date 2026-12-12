const FORMULA_PREFIX = /^[=+\-@\t\r]/;

function cell(value: string | number): string {
  let text = String(value);
  if (typeof value === 'string' && FORMULA_PREFIX.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

/** CSV com ";" e BOM, que é o que o Excel em português abre sem ajustes. */
export function toCsv(header: string[], rows: (string | number)[][]): string {
  return '﻿' + [header, ...rows].map((row) => row.map(cell).join(';')).join('\r\n');
}
