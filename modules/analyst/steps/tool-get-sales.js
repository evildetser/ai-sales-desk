import { getSales } from '../tools.js';

export function toolGetSales(query, { products, sales }) {
  return getSales(query, products, sales);
}
