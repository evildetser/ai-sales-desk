import { formatMoney } from '../../../shared/money.js';
import { tableRows } from '../../../shared/tables.js';

/** Node "Collect data": everything the agent and its tools need, in one item. */
export function collectData({ text, product, shop }, productItems, saleItems) {
  const products = tableRows(productItems);
  return {
    text,
    product,
    shop,
    listPriceText: product ? formatMoney(product.listPrice, shop) : '',
    products,
    sales: tableRows(saleItems),
    productNames: products.map(({ name }) => name).join(', '),
  };
}
