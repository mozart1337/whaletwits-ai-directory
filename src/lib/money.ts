/** All money math in integer cents. Rounding happens only in the large display. */
export function sumCents(values: number[]): number {
  return values.reduce((a, b) => {
    if (!Number.isInteger(b)) throw new Error(`non-integer cents: ${b}`);
    return a + b;
  }, 0);
}
export const annualCents = (monthlyCents: number) => monthlyCents * 12;

/** "$719.88" */
export function formatCents(cents: number): string {
  const neg = cents < 0; const c = Math.abs(cents);
  const dollars = Math.floor(c / 100).toLocaleString('en-US');
  return `${neg ? '−' : ''}$${dollars}.${String(c % 100).padStart(2, '0')}`;
}
/** Big display: whole dollars, half-up. 71988 → "$720". */
export function formatWholeDollars(cents: number): string {
  return `$${Math.round(cents / 100).toLocaleString('en-US')}`;
}
/** Monthly chip price: "$20" or "$19.99". */
export function formatPrice(cents: number): string {
  return cents % 100 === 0 ? `$${(cents / 100).toLocaleString('en-US')}` : formatCents(cents);
}
