import { TABLES } from '../../shared/tables.js';
import {
  INPUT,
  allFrom,
  claudeCall,
  form,
  from,
  ifEquals,
  resultPage,
  runWorkflow,
  step,
  switchOn,
  workflow,
} from '../../n8n/nodes.js';
import { addRow, getRows } from '../../n8n/table-nodes.js';

const FORM = {
  formTitle: 'Sales desk',
  formDescription:
    'Paste a buyer message, ask about stock or sales, ask for a listing, or write "Sold: 2 for 460".',
  formFields: {
    values: [
      { fieldLabel: 'Request', fieldType: 'textarea', requiredField: true },
      { fieldLabel: 'Product', fieldType: 'text', placeholder: 'Only if the request does not name it' },
    ],
  },
};

const RUN = {
  reply: 'Run buyer reply',
  stock: 'Run stock report',
  sale: 'Run record sale',
  analysis: 'Run sales analyst',
  listing: 'Run listing team',
  results: 'Run results report',
};

export function desk(ai) {
  const routes = Object.keys(RUN);
  const page = from('Prepare result');

  return workflow('desk', '0 Sales desk', {
    nodes: [
      form('Sales desk form', FORM, 'sales-desk', [0, 0]),
      getRows('Load settings', TABLES.settings, [220, 0]),
      getRows('Load products', TABLES.products, [440, 0]),
      step(
        'Open request',
        'desk/open-request',
        [from('Sales desk form'), allFrom('Load products'), allFrom('Load settings')],
        [660, 0],
      ),
      ifEquals('Needs AI?', '={{ $json.router }}', 'ai', [880, 0]),
      claudeCall('AI suggests a workflow', [1100, -100], ai),
      step('Pick workflow', 'desk/pick-workflow', [INPUT, from('Open request')], [1320, 0]),
      switchOn('Which workflow?', '={{ $json.route }}', routes, [1540, 0]),
      ...routes.map((route, index) => runWorkflow(RUN[route], route, [1820, index * 170 - 510])),
      step('Prepare result', 'desk/prepare-result', [INPUT, from('Pick workflow')], [2100, 0]),
      addRow('Log result', TABLES.log, page, [2320, 0]),
      resultPage('Show result', 'sales-desk-result', page, [2540, 0]),
    ],
    links: [
      ['Sales desk form', 'Load settings'],
      ['Load settings', 'Load products'],
      ['Load products', 'Open request'],
      ['Open request', 'Needs AI?'],
      ['Needs AI?', 'AI suggests a workflow', 0],
      ['Needs AI?', 'Pick workflow', 1],
      ['AI suggests a workflow', 'Pick workflow'],
      ['Pick workflow', 'Which workflow?'],
      ...routes.flatMap((route, index) => [
        ['Which workflow?', RUN[route], index],
        [RUN[route], 'Prepare result'],
      ]),
      ['Which workflow?', 'Prepare result', routes.length],
      ['Prepare result', 'Log result'],
      ['Log result', 'Show result'],
    ],
  });
}
