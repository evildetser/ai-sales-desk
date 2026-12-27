import { analyst } from './analyst/workflow.js';
import { desk } from './desk/workflow.js';
import { listing } from './listing/workflow.js';
import { products } from './products/workflow.js';
import { reply } from './reply/workflow.js';
import { results } from './results/workflow.js';
import { sale } from './sale/workflow.js';
import { stock } from './stock/workflow.js';

/** All workflows by file name. `ai` lets the end-to-end test swap in a fake AI. */
export function allWorkflows(ai) {
  return {
    '0-sales-desk': desk(ai),
    '1-products': products(),
    '2-stock-report': stock(),
    '3-record-sale': sale(),
    '4-buyer-reply': reply(ai),
    '5-sales-analyst': analyst(ai),
    '6-listing-team': listing(ai),
    '7-results-report': results(),
  };
}
