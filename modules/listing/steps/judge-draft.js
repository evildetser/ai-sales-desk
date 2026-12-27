import { parseJson } from '../../../shared/claude.js';
import { judgeListing } from '../judge-listing.js';

/** Node "Judge draft": decides between another round and the finish. */
export function judgeDraft(reviewer, writer, { product, shop }, runIndex) {
  const listing = String(writer.output ?? '').trim();
  const round = runIndex + 1;
  return { listing, round, ...judgeListing(listing, parseJson(reviewer.output), { product, shop }, round) };
}
