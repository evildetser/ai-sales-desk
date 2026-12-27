import { REPORT_DAYS } from '../../shared/config.js';
import { summarizeSales } from '../../shared/sales.js';

const REORDER_BELOW_DAYS = 21;

/** Days of stock left at the pace of the last 30 days. `null` means nothing was sold. */
export function stockStatus(product, sales, now) {
  const { units } = summarizeSales(sales, product.name, REPORT_DAYS, now);
  const daysLeft = units ? Math.floor((product.stock * REPORT_DAYS) / units) : null;
  const reorder = product.stock === 0 || (daysLeft !== null && daysLeft < REORDER_BELOW_DAYS);
  return { name: product.name, stock: product.stock, sold: units, daysLeft, reorder };
}
