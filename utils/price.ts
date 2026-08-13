export function parsePrice(value: string): number {
  const normalized = value.replace(/[^0-9.]/g, '');
  const amount = Number(normalized);

  if (!Number.isFinite(amount)) {
    throw new Error(`Unable to parse price from "${value}"`);
  }

  return amount;
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
