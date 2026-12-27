import { TABLES } from '../../shared/tables.js';
import { allFrom, calledByDesk, step, workflow } from '../../n8n/nodes.js';
import { getRows } from '../../n8n/table-nodes.js';

export function stock() {
  return workflow('stock', '2 Stock report (plain automation)', {
    nodes: [
      calledByDesk(),
      getRows('Load products', TABLES.products, [220, 0]),
      getRows('Load sales', TABLES.sales, [440, 0]),
      step('Report stock', 'stock/report-stock', [allFrom('Load products'), allFrom('Load sales')], [660, 0]),
    ],
    links: [
      ['Called by the desk', 'Load products'],
      ['Load products', 'Load sales'],
      ['Load sales', 'Report stock'],
    ],
  });
}
