import { REPORT_DAYS } from './config.js';
import { roundToCents } from './numbers.js';

export const ALL_PRODUCTS = 'all';

const DAY = 24 * 60 * 60 * 1000;

/** Orders, units, revenue and average price for the last `days` days. */
export function summarizeSales(sales, product, days = REPORT_DAYS, now = new Date()) {
  const start = new Date(now - days * DAY).toISOString().slice(0, 10);
  const rows = sales.filter(
    (sale) => sale.soldAt >= start && (product === ALL_PRODUCTS || sale.product === product),
  );
  const units = rows.reduce((sum, sale) => sum + sale.quantity, 0);
  const revenue = roundToCents(rows.reduce((sum, sale) => sum + sale.total, 0));
  const averagePrice = units ? roundToCents(revenue / units) : 0;
  return { product, days, orders: rows.length, units, revenue, averagePrice };
}
