import { findNumbers, roundToCents } from '../../shared/numbers.js';

const KNOWN_INTENTS = ['price_offer', 'availability', 'question'];
const PRICE_STEP = 5;

const handToSeller = (reason) => ({ route: 'seller', reason });

function counterPrice({ listPrice, minPrice }) {
  const middle = (listPrice + minPrice) / 2;
  return Math.min(listPrice, Math.ceil(middle / PRICE_STEP) * PRICE_STEP);
}

function draft(decision, quantity, unitPrice, reason) {
  return {
    route: 'draft',
    decision,
    quantity,
    unitPrice: roundToCents(unitPrice),
    total: roundToCents(unitPrice * quantity),
    reason,
  };
}

/**
 * Decides what to answer. The AI only describes the message; every price is set here.
 *
 * @param {object|null} request  what the AI read: intent, quantity, offer_amount, offer_basis
 * @param {object} product       price limits and stock
 * @param {string} message       the original message, to verify the offer
 */
export function decidePrice(request, product, message) {
  if (!request) return handToSeller('The AI answer could not be read.');
  if (!KNOWN_INTENTS.includes(request.intent)) return handToSeller('Not a normal sales question.');

  const quantity = request.quantity ?? 1;
  if (!Number.isInteger(quantity) || quantity < 1) return handToSeller('Unclear quantity.');
  if (quantity > product.stock) {
    return handToSeller(`Buyer wants ${quantity}, stock is ${product.stock}.`);
  }

  if (request.intent !== 'price_offer') {
    return draft('info', quantity, product.listPrice, 'No price offer. List price applies.');
  }

  const amount = request.offer_amount;
  if (!(amount > 0) || !findNumbers(message).includes(amount)) {
    return handToSeller('The offer amount is not in the message.');
  }
  if (quantity > 1 && !['each', 'total'].includes(request.offer_basis)) {
    return handToSeller('Unclear if the offer is per item or in total.');
  }

  const isTotal = quantity > 1 && request.offer_basis === 'total';
  const offerEach = isTotal ? amount / quantity : amount;

  if (offerEach >= product.listPrice) {
    return draft('accept', quantity, product.listPrice, 'Offer is at or above the list price.');
  }
  if (offerEach >= product.minPrice) {
    return draft('accept', quantity, offerEach, 'Offer is within the limits.');
  }
  return draft('counter', quantity, counterPrice(product), 'Offer is below the minimum.');
}
