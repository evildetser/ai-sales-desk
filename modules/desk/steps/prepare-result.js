import { OUTCOMES, result } from '../../../shared/results.js';
import { TASKS } from '../tasks.js';

const HELP =
  'Paste a message from a buyer, ask about stock or sales, or ask for a listing. To record a sale, write for example "Sold: 2 for 460".';

/** Node "Prepare result": one result shape for every workflow, also when one of them fails. */
export function prepareResult(output, { route, product, productNames }) {
  const page = { task: route, product: product?.name ?? '' };

  if (route === 'no shop') {
    return {
      ...page,
      title: 'Set up your shop first',
      ...result(OUTCOMES.STOPPED, 'Open the Shop setup form and choose a language and currency.'),
    };
  }
  if (route === 'no products') {
    return {
      ...page,
      title: 'No products yet',
      ...result(OUTCOMES.STOPPED, 'Open the Products form and add your first product.'),
    };
  }
  if (route === 'which product') {
    const text = `Fill in the Product field. You have: ${productNames.join(', ')}.`;
    return { ...page, title: 'Which product?', ...result(OUTCOMES.STOPPED, text) };
  }
  if (!TASKS[route]) return { ...page, title: 'I need more detail', ...result(OUTCOMES.STOPPED, HELP) };
  if (!output?.outcome) {
    const text = 'This workflow failed. Nothing was sent. Check the last execution in n8n.';
    return { ...page, title: TASKS[route].title, ...result(OUTCOMES.FAILED, text) };
  }

  const { outcome, note, html } = output;
  return { ...page, title: TASKS[route].title, outcome, note, html };
}
