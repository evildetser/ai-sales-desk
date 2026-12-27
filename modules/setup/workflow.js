import { CURRENCIES } from '../../shared/currencies.js';
import { LANGUAGES } from '../../shared/languages.js';
import { TABLES } from '../../shared/tables.js';
import { INPUT, form, from, resultPage, step, workflow } from '../../n8n/nodes.js';
import { createTable, saveRow } from '../../n8n/table-nodes.js';

const dropdown = (fieldLabel, options) => ({
  fieldLabel,
  fieldType: 'dropdown',
  fieldOptions: { values: options.map((option) => ({ option })) },
  requiredField: true,
});

const FORM = {
  formTitle: 'Set up your shop',
  formDescription: 'Creates the database. You can run it again to change the language or currency.',
  formFields: {
    values: [dropdown('Language', Object.keys(LANGUAGES)), dropdown('Currency', Object.keys(CURRENCIES))],
  },
};

export function setup() {
  return workflow('setup', '1 Shop setup (start here)', {
    nodes: [
      form('Setup form', FORM, 'shop-setup', [0, 0]),
      step('Read settings', 'setup/read-settings', [INPUT], [220, 0]),
      createTable('Create settings table', TABLES.settings, [440, 0]),
      createTable('Create products table', TABLES.products, [660, 0]),
      createTable('Create sales table', TABLES.sales, [880, 0]),
      createTable('Create log table', TABLES.log, [1100, 0]),
      saveRow(
        'Save settings',
        TABLES.settings,
        { match: 'key', row: from('Read settings', 'row') },
        [1320, 0],
      ),
      resultPage('Show result', 'shop-setup-result', from('Read settings'), [1540, 0]),
    ],
    links: [
      ['Setup form', 'Read settings'],
      ['Read settings', 'Create settings table'],
      ['Create settings table', 'Create products table'],
      ['Create products table', 'Create sales table'],
      ['Create sales table', 'Create log table'],
      ['Create log table', 'Save settings'],
      ['Save settings', 'Show result'],
    ],
  });
}
