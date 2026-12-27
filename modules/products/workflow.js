import { TABLES } from '../../shared/tables.js';
import { INPUT, form, from, ifEquals, resultPage, step, workflow } from '../../n8n/nodes.js';
import { createTable, saveRow } from '../../n8n/table-nodes.js';

const field = (fieldLabel, fieldType, placeholder) => ({
  fieldLabel,
  fieldType,
  placeholder,
  requiredField: true,
});

const FORM = {
  formTitle: 'Add or update a product',
  formDescription: 'Use the same name again to update a product.',
  formFields: {
    values: [
      field('Name', 'text', 'Beeswax block 500 g'),
      field('List price', 'number', '260'),
      field('Minimum price', 'number', '220'),
      field('Stock', 'number', '6'),
      field('Facts', 'textarea', 'Beeswax block, 500 g. Pickup in Voss.'),
    ],
  },
};

export function products() {
  return workflow('products', '1 Products (start here)', {
    nodes: [
      form('Product form', FORM, 'shop-products', [0, 0]),
      step('Read product', 'products/read-product', [INPUT], [220, 0]),
      ifEquals('Valid?', '={{ $json.status }}', 'valid', [440, 0]),
      createTable('Create products table', TABLES.products, [660, -100]),
      createTable('Create sales table', TABLES.sales, [880, -100]),
      createTable('Create log table', TABLES.log, [1100, -100]),
      saveRow(
        'Save product',
        TABLES.products,
        { match: 'name', row: from('Read product', 'row') },
        [1320, -100],
      ),
      step('Show product', 'products/show-product', [from('Read product')], [1540, 0]),
      resultPage('Show result', 'shop-products-result', from('Show product'), [1760, 0]),
    ],
    links: [
      ['Product form', 'Read product'],
      ['Read product', 'Valid?'],
      ['Valid?', 'Create products table', 0],
      ['Create products table', 'Create sales table'],
      ['Create sales table', 'Create log table'],
      ['Create log table', 'Save product'],
      ['Save product', 'Show product'],
      ['Valid?', 'Show product', 1],
      ['Show product', 'Show result'],
    ],
  });
}
