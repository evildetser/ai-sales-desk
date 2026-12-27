import { REPORT_DAYS } from '../../../shared/config.js';
import { OUTCOMES, result } from '../../../shared/results.js';
import { tableRows } from '../../../shared/tables.js';
import { stockStatus } from '../stock-status.js';

function line({ name, stock, sold, daysLeft, reorder }) {
  const pace =
    daysLeft === null
      ? `no sales in ${REPORT_DAYS} days`
      : `${sold} sold in ${REPORT_DAYS} days, about ${daysLeft} days left`;
  return `${reorder ? 'REORDER' : 'OK'}: ${name}, ${stock} in stock, ${pace}`;
}

/** Node "Report stock": no AI, only arithmetic. */
export function reportStock(productItems, saleItems) {
  const sales = tableRows(saleItems);
  const statuses = tableRows(productItems).map((product) => stockStatus(product, sales));
  return result(OUTCOMES.READY, statuses.map(line).join('\n'));
}
