import { shopSettings } from '../../../shared/tables.js';
import { productProblems } from '../check-product.js';

/** Node "Read product": the form as a table row, plus any problems. */
export function readProduct(form, settingItems) {
  const row = {
    name: String(form['Name'] ?? '').trim(),
    listPrice: Number(form['List price']),
    minPrice: Number(form['Minimum price']),
    stock: Number(form['Stock']),
    facts: String(form['Facts'] ?? '').trim(),
  };
  const shop = shopSettings(settingItems);
  const problems = shop ? productProblems(row) : ['Open the Shop setup form first.'];
  return { status: problems.length ? 'invalid' : 'valid', row, problems, shop };
}
