import { OUTCOMES, result } from '../../../shared/results.js';

/** Node "Finish listing": an approved listing, or the last draft with a clear warning. */
export function finishListing({ listing, round, approved, feedback }) {
  if (approved) return result(OUTCOMES.READY, listing, `Approved in round ${round}.`);
  if (!listing) return result(OUTCOMES.FAILED, 'The team could not write a listing.');
  return result(OUTCOMES.STOPPED, listing, `NOT APPROVED after ${round} rounds. Fix before use: ${feedback}`);
}
