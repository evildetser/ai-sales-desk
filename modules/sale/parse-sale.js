import { roundToCents } from '../../shared/numbers.js';

const AMOUNT = String.raw`(\d+(?:[.,]\d+)?)`;
const TOTAL = new RegExp(String.raw`^(\d+)\b.*\b(?:for|til)\s+${AMOUNT}`, 'i');
const EACH = new RegExp(String.raw`^(\d+)\s*x\s*${AMOUNT}`, 'i');

/** "Sold: 2 for 460" or "Sold: 2 x 230" -> { quantity: 2, total: 460 }. Null if it is anything else. */
export function parseSale(text) {
  const note = text.replace(/^\s*\w+:\s*/, '').replace(/(\d)[ .](?=\d{3}\b)/g, '$1');
  const each = note.match(EACH);
  const match = each || note.match(TOTAL);
  if (!match) return null;

  const quantity = Number(match[1]);
  const amount = Number(match[2].replace(',', '.'));
  if (!quantity || !amount) return null;
  return { quantity, total: roundToCents(each ? amount * quantity : amount) };
}
