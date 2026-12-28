import { hasLink } from '../../shared/links.js';
import { findPrices, formatMoney } from '../../shared/money.js';
import { findNumbers } from '../../shared/numbers.js';

export const MAX_ROUNDS = 3;

/** Hard rules that no reviewer agent can wave through. */
export function listingProblems(listing, product, shop) {
  if (!listing) return ['The listing is empty.'];

  const problems = [];
  const known = [product.listPrice, ...findNumbers(product.facts), ...findNumbers(product.name)];
  const unknown = findNumbers(listing).filter((number) => !known.includes(number));

  if (unknown.length) problems.push(`Remove numbers that are not in the facts: ${unknown.join(', ')}.`);
  if (!findPrices(listing, shop).includes(product.listPrice))
    problems.push(`State the price: ${formatMoney(product.listPrice, shop)}.`);
  if (hasLink(listing)) problems.push('Remove the link.');
  return problems;
}

/** Combines the reviewer's opinion with the hard rules. */
export function judgeListing(listing, review, { product, shop }, round) {
  const problems = listingProblems(listing, product, shop);
  if (!review) problems.push('The review could not be read.');
  else if (review.approved !== true)
    problems.push(String(review.feedback || 'The reviewer did not approve.'));

  const approved = problems.length === 0;
  return {
    approved,
    feedback: problems.join(' '),
    next: approved || round >= MAX_ROUNDS ? 'finish' : 'rewrite',
  };
}
