import { formatKr } from '../../../shared/numbers.js';
import { OUTCOMES, result } from '../../../shared/results.js';

/** Node "Show product": confirms the save or lists what to fix. */
export function showProduct({ status, row, problems }) {
  if (status === 'invalid') {
    return { title: 'Not saved', ...result(OUTCOMES.STOPPED, problems.join('\n')) };
  }
  const text = `${row.name}: ${formatKr(row.listPrice)}, ${row.stock} in stock.`;
  return {
    title: 'Product saved',
    ...result(OUTCOMES.READY, text, 'The minimum price is never sent to the AI.'),
  };
}
