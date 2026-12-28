import { CURRENCIES, DEFAULT_CURRENCY } from './currencies.js';
import { DEFAULT_LANGUAGE, LANGUAGES } from './languages.js';
import { joinThousands, toNumber } from './numbers.js';

const AMOUNT = String.raw`(\d+(?:[.,]\d+)?)`;

const currencyOf = (shop) => CURRENCIES[shop?.currency] ?? CURRENCIES[DEFAULT_CURRENCY];
const languageOf = (shop) => LANGUAGES[shop?.language] ?? LANGUAGES[DEFAULT_LANGUAGE];

/** 227.5 -> "227,50 kr" or "$227.50", depending on the shop. */
export function formatMoney(amount, shop) {
  const { symbol, before } = currencyOf(shop);
  const text = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  const number = text.replace('.', languageOf(shop).decimal);
  return before ? `${symbol}${number}` : `${number} ${symbol}`;
}

/** Amounts with a currency next to them: "2 for 1 200 kr" -> [1200] */
export function findPrices(text, shop) {
  const words = `(?:${currencyOf(shop).words.join('|')})`;
  const price = new RegExp(String.raw`${words}\.?\s*${AMOUNT}|${AMOUNT}\s*${words}`, 'gi');
  return [...joinThousands(text).matchAll(price)].map((match) => toNumber(match[1] ?? match[2]));
}
