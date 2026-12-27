import { claudeRequest } from '../../../shared/claude.js';
import { MAX_TEXT_LENGTH } from '../../../shared/config.js';
import { shopSettings, tableRows } from '../../../shared/tables.js';
import { matchProduct } from '../match-product.js';
import { ROUTER_PROMPT } from '../prompt.js';
import { isSaleNote } from '../tasks.js';

/** Node "Open request": finds the product and decides if the AI has to route the request. */
export function openRequest(form, productItems, settingItems) {
  const text = String(form['Request'] ?? '')
    .trim()
    .slice(0, MAX_TEXT_LENGTH);
  const products = tableRows(productItems);
  const hint = String(form['Product'] ?? '').trim();

  return {
    text,
    shop: shopSettings(settingItems),
    product: matchProduct(hint || text, products),
    productNames: products.map(({ name }) => name),
    router: isSaleNote(text) ? 'code' : 'ai',
    request: claudeRequest(ROUTER_PROMPT, ['<request>', text, '</request>']),
  };
}
