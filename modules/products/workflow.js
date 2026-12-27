import { TABLES } from '../../shared/tables.js';
import { allFrom, form, from, ifEquals, resultPage, step, workflow } from '../../n8n/nodes.js';
import { getRows, saveRow } from '../../n8n/table-nodes.js';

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
      field('Name', 'text', 'Oak chair'),
      field('List price', 'number', '120'),
      field('Minimum price', 'number', '95'),
      field('Stock', 'number', '6'),
      field('Facts', 'textarea', 'Oak chair, 45 cm seat height, made in 2019. Pickup in Bergen.'),
    ],
  },
};

export function products() {
  return workflow('products', '2 Products', {
    nodes: [
      form('Product form', FORM, 'shop-products', [0, 0]),
      getRows('Load settings', TABLES.settings, [220, 0]),
      step(
        'Read product',
        'products/read-product',
        [from('Product form'), allFrom('Load settings')],
        [440, 0],
      ),
      ifEquals('Valid?', '={{ $json.status }}', 'valid', [660, 0]),
      saveRow(
        'Save product',
        TABLES.products,
        { match: 'name', row: from('Read product', 'row') },
        [880, -100],
      ),
      step('Show product', 'products/show-product', [from('Read product')], [1100, 0]),
      resultPage('Show result', 'shop-products-result', from('Show product'), [1320, 0]),
    ],
    links: [
      ['Product form', 'Load settings'],
      ['Load settings', 'Read product'],
      ['Read product', 'Valid?'],
      ['Valid?', 'Save product', 0],
      ['Save product', 'Show product'],
      ['Valid?', 'Show product', 1],
      ['Show product', 'Show result'],
    ],
  });
}
