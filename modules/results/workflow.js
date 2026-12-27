import { TABLES } from '../../shared/tables.js';
import { allFrom, calledByDesk, step, workflow } from '../../n8n/nodes.js';
import { getRows } from '../../n8n/table-nodes.js';

export function results() {
  return workflow('results', '7 Results report (plain automation)', {
    nodes: [
      calledByDesk(),
      getRows('Load log', TABLES.log, [220, 0]),
      step('Report results', 'results/report-results', [allFrom('Load log')], [440, 0]),
    ],
    links: [
      ['Called by the desk', 'Load log'],
      ['Load log', 'Report results'],
    ],
  });
}
