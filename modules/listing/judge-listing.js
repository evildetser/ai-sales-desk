import { findNumbers, findPrices } from '../../shared/numbers.js';

export const MAX_ROUNDS = 3;

const LINK = /https?:|www\./i;

/** Hard rules that no reviewer agent can wave through. */
export function listingProblems(listing, product) {
  if (!listing) return ['The listing is empty.'];

  const problems = [];
  const known = [product.listPrice, ...findNumbers(product.facts), ...findNumbers(product.name)];
  const unknown = findNumbers(listing).filter((number) => !known.includes(number));

  if (unknown.length) problems.push(`Remove numbers that are not in the facts: ${unknown.join(', ')}.`);
  if (!findPrices(listing).includes(product.listPrice))
    problems.push(`State the price: ${product.listPrice} kr.`);
  if (LINK.test(listing)) problems.push('Remove the link.');
  return problems;
}

/** Combines the reviewer's opinion with the hard rules. */
export function judgeListing(listing, review, product, round) {
  const problems = listingProblems(listing, product);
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
