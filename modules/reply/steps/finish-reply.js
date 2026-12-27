import { responseText } from '../../../shared/claude.js';
import { OUTCOMES, result } from '../../../shared/results.js';
import { checkReply } from '../check-reply.js';
import { standardReply } from '../standard-replies.js';

/** Node "Check the reply": the AI draft if it passes, otherwise a standard reply. */
export function finishReply(aiResponse, plan, { product }) {
  const aiDraft = responseText(aiResponse);
  const problems = checkReply(aiDraft, plan, product);
  const decision = `Decision: ${plan.decision}. ${plan.reason}`;

  if (!problems.length) return result(OUTCOMES.READY, aiDraft, `${decision} AI draft, checks passed.`);
  return result(
    OUTCOMES.CORRECTED,
    standardReply(plan, product),
    `${decision} Standard reply, AI draft blocked (${problems.join('; ')}).`,
  );
}
