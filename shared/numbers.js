const NUMBER = /\d+(?:[.,]\d+)?/g;
const THOUSANDS_GAP = /(\d)[ .,\u00a0](?=\d{3}(?!\d))/g;

/** "1 200", "1.200" and "1,200" -> "1200" */
export const joinThousands = (text) => String(text).replace(THOUSANDS_GAP, '$1');

export const toNumber = (text) => Number(text.replace(',', '.'));

/** "2 for 1 200 kr" -> [2, 1200] */
export function findNumbers(text) {
  return (joinThousands(text).match(NUMBER) || []).map(toNumber);
}

export function roundToCents(amount) {
  return Math.round(amount * 100) / 100;
}
