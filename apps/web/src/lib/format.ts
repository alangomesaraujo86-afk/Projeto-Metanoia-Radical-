const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const integer = new Intl.NumberFormat('pt-BR');
const dateTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });

export const money = (cents: number) => currency.format(cents / 100);
export const count = (value: number) => integer.format(value);
export const when = (value: string) => dateTime.format(new Date(value));
export const shortDay = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;
export const signed = (value: number) => (value > 0 ? `+${count(value)}` : count(value));
