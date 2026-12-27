import { TABLES } from '../../shared/tables.js';
import { INPUT, calledByDesk, from, ifEquals, step, workflow } from '../../n8n/nodes.js';
import { addRow, updateRow } from '../../n8n/table-nodes.js';

export function sale() {
  return workflow('sale', '4 Record sale (plain automation)', {
    nodes: [
      calledByDesk(),
      step('Read sale', 'sale/read-sale', [INPUT], [220, 0]),
      ifEquals('Can be recorded?', '={{ $json.status }}', 'ok', [440, 0]),
      addRow('Add sale', TABLES.sales, from('Read sale', 'row'), [660, -100], { stopOnError: true }),
      updateRow(
        'Update stock',
        TABLES.products,
        { match: 'name', row: from('Read sale', 'stock'), columns: ['stock'] },
        [880, -100],
      ),
      step('Confirm sale', 'sale/confirm-sale', [from('Read sale')], [1100, 0]),
    ],
    links: [
      ['Called by the desk', 'Read sale'],
      ['Read sale', 'Can be recorded?'],
      ['Can be recorded?', 'Add sale', 0],
      ['Add sale', 'Update stock'],
      ['Update stock', 'Confirm sale'],
      ['Can be recorded?', 'Confirm sale', 1],
    ],
  });
}
