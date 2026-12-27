import { responseJson } from '../../../shared/claude.js';
import { TASKS, acceptSuggestion } from '../tasks.js';

/** Node "Pick workflow": the AI suggests, the task list decides. */
export function pickWorkflow(aiResponse, { text, shop, product, productNames, router }) {
  const task = router === 'code' ? 'sale' : acceptSuggestion(responseJson(aiResponse));

  let route = task;
  if (!shop) route = 'no shop';
  else if (!productNames.length) route = 'no products';
  else if (TASKS[task]?.needsProduct && !product) route = 'which product';
  return { route, text, shop, product, productNames };
}
