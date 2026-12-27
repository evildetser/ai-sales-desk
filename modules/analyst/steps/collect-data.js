import { tableRows } from '../../../shared/tables.js';

/** Node "Collect data": everything the agent and its tools need, in one item. */
export function collectData({ text, product }, productItems, saleItems) {
  const products = tableRows(productItems);
  return {
    text,
    product,
    products,
    sales: tableRows(saleItems),
    productNames: products.map(({ name }) => name).join(', '),
  };
}
