// `symbol` is used when the desk writes a price. `words` are all the ways a price can be written.

export const DEFAULT_CURRENCY = 'EUR';

export const CURRENCIES = {
  EUR: { symbol: '€', words: ['€', 'eur', 'euros?'] },
  USD: { symbol: '$', before: true, words: ['\\$', 'usd', 'dollars?'] },
  GBP: { symbol: '£', before: true, words: ['£', 'gbp', 'pounds?'] },
  NOK: { symbol: 'kr', words: ['kr', 'nok', ',-'] },
  SEK: { symbol: 'kr', words: ['kr', 'sek', ':-'] },
  DKK: { symbol: 'kr', words: ['kr', 'dkk', ',-'] },
  PLN: { symbol: 'zł', words: ['zł', 'pln', 'zl'] },
  UAH: { symbol: '₴', words: ['₴', 'грн', 'uah', 'грив'] },
};
