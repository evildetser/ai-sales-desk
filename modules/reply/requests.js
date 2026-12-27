import { claudeRequest } from '../../shared/claude.js';
import { READ_MESSAGE_PROMPT, WRITE_REPLY_PROMPT } from './prompts.js';

const quoteBuyer = (message) => ['<buyer_message>', message, '</buyer_message>'];

export function readMessageRequest(message, product) {
  return claudeRequest(READ_MESSAGE_PROMPT, [`Product: ${product.name}`, ...quoteBuyer(message)]);
}

// The minimum price is left out on purpose: the AI cannot leak what it never sees.
export function writeReplyRequest(message, product, plan) {
  return claudeRequest(WRITE_REPLY_PROMPT, [
    `Product: ${product.name}`,
    `Facts: ${product.facts}`,
    `List price: ${product.listPrice} kr`,
    `Decision: ${plan.decision}`,
    `Quantity: ${plan.quantity}`,
    `Price each: ${plan.unitPrice} kr`,
    `Total: ${plan.total} kr`,
    ...quoteBuyer(message),
  ]);
}
