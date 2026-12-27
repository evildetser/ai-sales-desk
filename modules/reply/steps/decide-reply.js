import { responseJson } from '../../../shared/claude.js';
import { OUTCOMES, result } from '../../../shared/results.js';
import { decidePrice } from '../decide-price.js';
import { writeReplyRequest } from '../requests.js';

/** Node "Decide price": a plan for the AI writer, or a note for the seller. */
export function decideReply(aiResponse, { text, product, shop }) {
  const plan = decidePrice(responseJson(aiResponse), product, text);
  if (plan.route === 'seller') {
    return { ...plan, ...result(OUTCOMES.HANDED_OVER, 'Answer this one yourself.', plan.reason) };
  }
  return { ...plan, request: writeReplyRequest(text, product, plan, shop) };
}
