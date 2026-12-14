import { CurrencyCode, EstateCategory } from '../types/estate';

const RATES: Record<CurrencyCode, number> = {
  KES: 1,
  USD: 1 / 129.5,
  EUR: 1 / 136.8,
  GBP: 1 / 164.2,
  AED: 1 / 35.25,
};

export function formatEstatePrice(
  priceKes: number,
  currency: CurrencyCode,
  category?: EstateCategory
): string {
  const converted = priceKes * RATES[currency];
  const suffix = category === 'rental' ? ' / mo' : '';

  if (currency === 'KES') {
    if (converted >= 1_000_000) {
      const millions = converted / 1_000_000;
      return `KES ${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)}M${suffix}`;
    }
    return `KES ${Math.round(converted).toLocaleString()}${suffix}`;
  }

  return (
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(converted) + suffix
  );
}
