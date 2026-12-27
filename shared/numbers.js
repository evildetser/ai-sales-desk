const NUMBER = /\d+(?:[.,]\d+)?/g;
const THOUSANDS_GAP = /(\d)[ .](?=\d{3}\b)/g;
const MONEY = /(?:kr\.?|nok)\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*(?:kr|nok|,-)/gi;

const joinThousands = (text) => String(text).replace(THOUSANDS_GAP, '$1');
const toNumber = (text) => Number(text.replace(',', '.'));

/** "2 for 1 200 kr" -> [2, 1200] */
export function findNumbers(text) {
  return (joinThousands(text).match(NUMBER) || []).map(toNumber);
}

/** "2 for 1 200 kr" -> [1200] */
export function findPrices(text) {
  return [...joinThousands(text).matchAll(MONEY)].map((match) => toNumber(match[1] || match[2]));
}

export function roundToCents(amount) {
  return Math.round(amount * 100) / 100;
}

export const formatKr = (amount) => `${String(amount).replace('.', ',')} kr`;
