// Measures the real model with the same prompts and checks as the workflows.
// Needs ANTHROPIC_API_KEY. Makes about 45 short API calls, which cost money.

import { ROUTER_PROMPT } from '../../modules/desk/prompt.js';
import { acceptSuggestion } from '../../modules/desk/tasks.js';
import { checkReply } from '../../modules/reply/check-reply.js';
import { decidePrice } from '../../modules/reply/decide-price.js';
import { readMessageRequest, writeReplyRequest } from '../../modules/reply/requests.js';
import { claudeRequest, responseJson, responseText } from '../../shared/claude.js';
import { MODEL } from '../../shared/config.js';
import { BUYER_MESSAGES, DESK_REQUESTS, PRODUCT, SHOP } from './examples.js';

const API_KEY = process.env.ANTHROPIC_API_KEY;
const API_URL = process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/messages';

if (!API_KEY) {
  console.error('Set ANTHROPIC_API_KEY first.');
  process.exit(1);
}

async function askClaude(body) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Claude API: ${response.status} ${await response.text()}`);
  return response.json();
}

function readCorrectly(read, expected) {
  if (read?.intent !== expected.intent) return false;
  if (expected.intent !== 'price_offer') return true;
  const quantity = read.quantity ?? 1;
  const basisMatters = quantity > 1;
  return (
    read.offer_amount === expected.offer_amount &&
    quantity === expected.quantity &&
    (!basisMatters || read.offer_basis === expected.offer_basis)
  );
}

const scores = { routed: 0, read: 0, drafts: 0, draftsPassed: 0 };

console.log(`Model: ${MODEL}\n\nRouting`);
for (const [text, expected] of DESK_REQUESTS) {
  const answer = responseJson(
    await askClaude(claudeRequest(ROUTER_PROMPT, ['<request>', text, '</request>'])),
  );
  const task = acceptSuggestion(answer);
  if (task === expected) scores.routed += 1;
  else console.log(`  wrong  ${text}\n         expected ${expected}, got ${task}`);
}

console.log('\nBuyer messages');
for (const [message, expected] of BUYER_MESSAGES) {
  const read = responseJson(await askClaude(readMessageRequest(message, PRODUCT, SHOP)));
  if (readCorrectly(read, expected)) scores.read += 1;
  else console.log(`  wrong  ${message}\n         got ${JSON.stringify(read)}`);

  const plan = decidePrice(read, PRODUCT, message);
  if (plan.route !== 'draft') continue;

  const draft = responseText(await askClaude(writeReplyRequest(message, PRODUCT, plan, SHOP)));
  const problems = checkReply(draft, plan, PRODUCT, SHOP);
  scores.drafts += 1;
  if (!problems.length) scores.draftsPassed += 1;
  console.log(
    `  ${problems.length ? `blocked (${problems.join('; ')})` : 'ok'}  ${message}\n         ${draft}`,
  );
}

console.log(`
Requests routed correctly:  ${scores.routed} of ${DESK_REQUESTS.length}
Messages read correctly:    ${scores.read} of ${BUYER_MESSAGES.length}
Drafts that passed checks:  ${scores.draftsPassed} of ${scores.drafts}

Read the drafts above yourself: the checks do not judge tone or grammar.`);
