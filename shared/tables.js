// The n8n data tables. They are created by the Shop setup workflow.

export const TABLES = {
  settings: {
    name: 'shop_settings',
    columns: { key: 'string', language: 'string', currency: 'string' },
  },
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

/** Language and currency of the shop, or null before the setup form is used. */
export function shopSettings(items) {
  const row = tableRows(items).find(({ key }) => key === 'shop');
  return row ? { language: row.language, currency: row.currency } : null;
}
