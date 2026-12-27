import { formatMoney } from '../../../shared/money.js';
import { OUTCOMES, result } from '../../../shared/results.js';

/** Node "Show product": confirms the save or lists what to fix. */
export function showProduct({ status, row, problems, shop }) {
  if (status === 'invalid') {
    return { title: 'Not saved', ...result(OUTCOMES.STOPPED, problems.join('\n')) };
  }
  const text = `${row.name}: ${formatMoney(row.listPrice, shop)}, ${row.stock} in stock.`;
  return {
    title: 'Product saved',
    ...result(OUTCOMES.READY, text, 'The minimum price is never sent to the AI.'),
  };
}
