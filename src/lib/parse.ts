/** Parse a user-typed dollar amount into integer cents without floating-point drift. "19.99" → 1999. Invalid → null. */
export function parseDollarsToCents(input: string): number | null {
  const s = input.trim().replace(/^\$/, '').replace(/,/g, '');
  if (s === '') return 0;
  const m = /^(\d{1,6})(?:\.(\d{0,2}))?$/.exec(s);
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0') || 0);
}
export function centsToInput(c: number): string { return (c / 100).toFixed(2); }
