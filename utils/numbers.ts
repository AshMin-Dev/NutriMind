// German keyboards type decimals with a comma ("1,5"), which parseFloat would cut to 1.
export function parseDecimal(text: string): number {
  return Number.parseFloat(text.trim().replace(',', '.'));
}
