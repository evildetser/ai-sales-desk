import { from, tool } from '../../n8n/nodes.js';

const product = { type: 'string', description: 'Exact product name' };
const days = { type: 'number', description: 'How many days back' };

/** The two tools as n8n nodes. Used by the analyst and by the researcher in the listing team. */
export function shopTools([x, y]) {
  const data = from('Collect data');
  return [
    tool('get_product', 'analyst/tool-get-product', {
      description: 'Facts, list price and stock for one product.',
      properties: { product },
      args: [data],
      position: [x, y],
    }),
    tool('get_sales', 'analyst/tool-get-sales', {
      description: 'Orders, units, revenue and average price in NOK. Use product "all" for the whole shop.',
      properties: { product, days },
      args: [data],
      position: [x + 160, y],
    }),
  ];
}
