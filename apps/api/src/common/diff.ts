export interface Change {
  field: string;
  before: unknown;
  after: unknown;
}

export function diffFields(before: object, after: object, fields: string[]): Change[] {
  return fields.flatMap((field) => {
    const previous = (before as Record<string, unknown>)[field] ?? null;
    const next = (after as Record<string, unknown>)[field] ?? null;
    return JSON.stringify(previous) === JSON.stringify(next) ? [] : [{ field, before: previous, after: next }];
  });
}
