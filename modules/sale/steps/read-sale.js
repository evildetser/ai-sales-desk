import { formatMoney } from '../../../shared/money.js';
import { OUTCOMES, result } from '../../../shared/results.js';
import { parseSale } from '../parse-sale.js';

const refuse = (reason) => ({ status: 'refused', ...result(OUTCOMES.STOPPED, `Not recorded. ${reason}`) });

/** Node "Read sale": the new table row and the new stock, or a reason to refuse. */
export function readSale({ text, product, shop }) {
  const sale = parseSale(text);
  if (!sale) return refuse('Write it like "Sold: 2 for 460" or "Sold: 2 x 230".');
  if (sale.quantity > product.stock) return refuse(`${product.name} has only ${product.stock} in stock.`);

  const stock = product.stock - sale.quantity;
  const soldAt = new Date().toISOString().slice(0, 10);
  const low = sale.total / sale.quantity < product.minPrice ? 'Note: this is below your minimum price.' : '';
  const message = `Recorded: ${sale.quantity} x ${product.name} for ${formatMoney(sale.total, shop)}. ${stock} left in stock.`;
  return {
    status: 'ok',
    row: { product: product.name, quantity: sale.quantity, total: sale.total, soldAt },
    stock: { name: product.name, stock },
    ...result(OUTCOMES.READY, message, low),
  };
}
