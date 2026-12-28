import { hasLink } from '../../shared/links.js';
import { findPrices } from '../../shared/money.js';
import { findNumbers } from '../../shared/numbers.js';

const MAX_LENGTH = 600;

/** Returns a list of problems in the AI draft. An empty list means the draft is safe to show. */
export function checkReply(reply, plan, product, shop) {
  if (!reply) return ['empty reply'];

  const problems = [];
  if (reply.length > MAX_LENGTH) problems.push('too long');
  if (hasLink(reply)) problems.push('contains a link or email');

  const allowedPrices = [plan.unitPrice, plan.total, product.listPrice];
  const wrongPrices = findPrices(reply, shop).filter((price) => !allowedPrices.includes(price));
  if (wrongPrices.length) problems.push(`wrong price: ${wrongPrices.join(', ')}`);

  const allowedNumbers = [
    ...allowedPrices,
    plan.quantity,
    ...findNumbers(product.facts),
    ...findNumbers(product.name),
  ];
  const numbers = findNumbers(reply);
  const unknown = numbers.filter((n) => !allowedNumbers.includes(n) && !wrongPrices.includes(n));
  if (unknown.length) problems.push(`unknown number: ${unknown.join(', ')}`);

  const statesPrice = numbers.includes(plan.unitPrice) || numbers.includes(plan.total);
  if (plan.decision !== 'info' && !statesPrice) problems.push('agreed price is missing');

  return problems;
}
