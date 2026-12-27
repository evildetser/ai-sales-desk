import { ALL_PRODUCTS, summarizeSales } from '../../shared/sales.js';

const list = (products) => products.map(({ name }) => name).join(', ');

/** Tool "get_product". Leaves out the minimum price on purpose. */
export function getProduct({ product }, products) {
  const found = products.find(({ name }) => name === product);
  if (!found) return `Unknown product. Choose one of: ${list(products)}`;
  const { name, listPrice, stock, facts } = found;
  return JSON.stringify({ product: name, listPrice, stock, facts });
}

/** Tool "get_sales". */
export function getSales({ product, days }, products, sales) {
  if (product !== ALL_PRODUCTS && !products.some(({ name }) => name === product)) {
    return `Unknown product. Choose "all" or one of: ${list(products)}`;
  }
  if (!(days > 0)) return 'days must be a positive number';
  return JSON.stringify(summarizeSales(sales, product, days));
}
