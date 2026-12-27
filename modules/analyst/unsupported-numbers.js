import { findNumbers } from '../../shared/numbers.js';

/** Numbers in the answer that came from neither the tools nor the question. */
export function unsupportedNumbers(answer, question, toolResults) {
  const known = [question, ...toolResults].flatMap(findNumbers);
  return findNumbers(answer).filter((number) => !known.includes(number));
}
