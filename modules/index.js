import { analyst } from './analyst/workflow.js';
import { desk } from './desk/workflow.js';
import { listing } from './listing/workflow.js';
import { products } from './products/workflow.js';
import { reply } from './reply/workflow.js';
import { results } from './results/workflow.js';
import { setup } from './setup/workflow.js';
import { sale } from './sale/workflow.js';
import { stock } from './stock/workflow.js';

/** All workflows by file name. `ai` lets the end-to-end test swap in a fake AI. */
export function allWorkflows(ai) {
  return {
    '0-sales-desk': desk(ai),
    '1-shop-setup': setup(),
    '2-products': products(),
    '3-stock-report': stock(),
    '4-record-sale': sale(),
    '5-buyer-reply': reply(ai),
    '6-sales-analyst': analyst(ai),
    '7-listing-team': listing(ai),
    '8-results-report': results(),
  };
}
