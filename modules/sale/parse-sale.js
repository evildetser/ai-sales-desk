import { LANGUAGES } from '../../shared/languages.js';
import { joinThousands, roundToCents, toNumber } from '../../shared/numbers.js';

const SALE_AMOUNT = String.raw`\D{0,2}(\d+(?:[.,]\d+)?)`;
const FOR = Object.values(LANGUAGES)
  .map(({ total }) => total)
  .join('|');
const TOTAL = new RegExp(String.raw`^(\d+)(?:\s.*?)?\s(?:${FOR})\s+${SALE_AMOUNT}`, 'i');
const EACH = new RegExp(String.raw`^(\d+)\s*[x×]\s*${SALE_AMOUNT}`, 'i');

/** "Sold: 2 for 460" or "Sold: 2 x 230" -> { quantity: 2, total: 460 }. Null if it is anything else. */
export function parseSale(text) {
  const note = joinThousands(text.slice(text.indexOf(':') + 1).trim());
  const each = note.match(EACH);
  const match = each || note.match(TOTAL);
  if (!match) return null;

  const quantity = Number(match[1]);
  const amount = toNumber(match[2]);
  if (!quantity || !amount) return null;
  return { quantity, total: roundToCents(each ? amount * quantity : amount) };
}
