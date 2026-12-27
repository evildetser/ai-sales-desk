import { claudeRequest } from '../../shared/claude.js';
import { formatMoney } from '../../shared/money.js';
import { READ_MESSAGE_PROMPT, WRITE_REPLY_PROMPT } from './prompts.js';

const quoteBuyer = (message) => ['<buyer_message>', message, '</buyer_message>'];

export function readMessageRequest(message, product, shop) {
  return claudeRequest(READ_MESSAGE_PROMPT, [
    `Product: ${product.name}`,
    `Currency: ${shop.currency}`,
    ...quoteBuyer(message),
  ]);
}

// The minimum price is left out on purpose: the AI cannot leak what it never sees.
export function writeReplyRequest(message, product, plan, shop) {
  return claudeRequest(WRITE_REPLY_PROMPT, [
    `Reply in: ${shop.language}`,
    `Product: ${product.name}`,
    `Facts: ${product.facts}`,
    `List price: ${formatMoney(product.listPrice, shop)}`,
    `Decision: ${plan.decision}`,
    `Quantity: ${plan.quantity}`,
    `Price each: ${formatMoney(plan.unitPrice, shop)}`,
    `Total: ${formatMoney(plan.total, shop)}`,
    ...quoteBuyer(message),
  ]);
}
