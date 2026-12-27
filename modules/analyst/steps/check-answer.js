import { OUTCOMES, result } from '../../../shared/results.js';
import { unsupportedNumbers } from '../unsupported-numbers.js';

const asText = (value) => (typeof value === 'string' ? value : JSON.stringify(value));

/** Node "Check the numbers": shows the answer only if every number came from a tool. */
export function checkAnswer(agent, { text }) {
  const answer = String(agent.output ?? '').trim();
  const toolResults = (agent.intermediateSteps ?? []).map(({ observation }) => asText(observation));

  if (!answer) return result(OUTCOMES.FAILED, 'The analyst could not answer.');
  if (!toolResults.length) {
    return result(
      OUTCOMES.STOPPED,
      'The analyst answered without looking at the data, so the answer is hidden.',
    );
  }

  const unsupported = unsupportedNumbers(answer, text, toolResults);
  if (unsupported.length) {
    const reason = `Answer hidden: ${unsupported.join(', ')} is not in the data. Data found:`;
    return result(OUTCOMES.CORRECTED, [reason, ...toolResults].join('\n'));
  }
  return result(OUTCOMES.READY, answer, `Data lookups: ${toolResults.length}. All numbers checked.`);
}
