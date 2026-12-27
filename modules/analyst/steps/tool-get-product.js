import { getProduct } from '../tools.js';

export function toolGetProduct(query, { products }) {
  return getProduct(query, products);
}
