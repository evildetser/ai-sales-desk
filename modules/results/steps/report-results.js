import { OUTCOMES, result } from '../../../shared/results.js';
import { tableRows } from '../../../shared/tables.js';
import { countResults } from '../count-results.js';

const EXPLAIN = {
  [OUTCOMES.READY]: 'ready to use',
  [OUTCOMES.CORRECTED]: 'corrected by a check',
  [OUTCOMES.HANDED_OVER]: 'handed to you',
  [OUTCOMES.STOPPED]: 'stopped, more input needed',
  [OUTCOMES.FAILED]: 'failed',
};

/** Node "Report results": what happened to the requests so far. */
export function reportResults(logItems) {
  const rows = tableRows(logItems);
  if (!rows.length) return result(OUTCOMES.READY, 'No requests logged yet.');

  const lines = countResults(rows).map(([outcome, count]) => `${count} ${EXPLAIN[outcome] ?? outcome}`);
  return result(OUTCOMES.READY, [`${rows.length} requests so far:`, ...lines].join('\n'));
}
