import { LANGUAGES } from '../../shared/languages.js';
import { joinThousands, roundToCents, toNumber } from '../../shared/numbers.js';

const allWords = (key) =>
  Object.values(LANGUAGES)
    .map((language) => language[key])
    .join('|');

const SALE_AMOUNT = String.raw`\D{0,2}(\d+(?:[.,]\d+)?)`;
const FOR = new RegExp(String.raw`^(\d+)(?:\s.*?)??\s(?:${allWords('total')})\s+${SALE_AMOUNT}(.*)$`, 'i');
const TIMES = new RegExp(String.raw`^(\d+)\s*[x×]\s*${SALE_AMOUNT}`, 'i');
const EACH = new RegExp(String.raw`(?:^|\s)(?:${allWords('each')})(?:[\s.]|$)`, 'i');

/**
 * Reads the seller's own note. Returns null if it is not clear.
 * "2 for 460", "2 x 230" and "2 for 230 each" all give { quantity: 2, total: 460 }.
 */
export function parseSale(text) {
  const note = joinThousands(text.slice(text.indexOf(':') + 1).trim());
  const times = note.match(TIMES);
  const match = times || note.match(FOR);
  if (!match) return null;

  const quantity = Number(match[1]);
  const amount = toNumber(match[2]);
  const rest = match[3] ?? '';
  if (!quantity || !amount || /\d/.test(rest)) return null;

  const isEach = Boolean(times) || EACH.test(rest);
  return { quantity, total: roundToCents(isEach ? amount * quantity : amount) };
}
