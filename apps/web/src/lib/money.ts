/** Aceita "69,90", "1.234,56", "69.90" e "1.234". Devolve centavos ou null. */
export function parseMoney(text: string): number | null {
  let value = text.replace(/R\$|\s/g, '');
  if (!value) return null;
  if (value.includes(',')) value = value.replaceAll('.', '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(value)) value = value.replaceAll('.', '');
  return /^\d+(\.\d{1,2})?$/.test(value) ? Math.round(Number(value) * 100) : null;
}

export const moneyInput = (cents: number | null | undefined) =>
  cents === null || cents === undefined ? '' : (cents / 100).toFixed(2).replace('.', ',');
