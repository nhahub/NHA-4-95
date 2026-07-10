export const PRICE_RANGES = [
  { id: 'budget', label: 'Budget Friendly', symbol: '$' },
  { id: 'mid', label: 'Mid Range', symbol: '$$' },
  { id: 'premium', label: 'Premium', symbol: '$$$' },
];

export const getPriceSymbol = (priceId) => {
  const p = PRICE_RANGES.find(r => r.id === priceId);
  return p ? p.symbol : '$';
};

export const getPriceLabel = (priceId) => {
  const p = PRICE_RANGES.find(r => r.id === priceId);
  return p ? p.label : priceId;
};
