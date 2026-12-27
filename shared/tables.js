// The three n8n data tables. They are created by the Products workflow.

export const TABLES = {
  products: {
    name: 'shop_products',
    columns: { name: 'string', listPrice: 'number', minPrice: 'number', stock: 'number', facts: 'string' },
  },
  sales: {
    name: 'shop_sales',
    columns: { product: 'string', quantity: 'number', total: 'number', soldAt: 'string' },
  },
  log: {
    name: 'shop_log',
    columns: { task: 'string', product: 'string', outcome: 'string', note: 'string' },
  },
};

/** Rows of a "get all" table node. An empty table gives one empty item, which is dropped. */
export function tableRows(items) {
  return items.map(({ json }) => json).filter((row) => row.id !== undefined);
}
