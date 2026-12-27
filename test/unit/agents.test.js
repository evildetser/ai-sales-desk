import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkAnswer } from '../../modules/analyst/steps/check-answer.js';
import { getProduct, getSales } from '../../modules/analyst/tools.js';
import { unsupportedNumbers } from '../../modules/analyst/unsupported-numbers.js';
import { judgeListing } from '../../modules/listing/judge-listing.js';
import { finishReply } from '../../modules/reply/steps/finish-reply.js';

const SHOP = { language: 'Norwegian', currency: 'NOK' };
const PRODUCT = { name: 'Block 500 g', listPrice: 260, minPrice: 220, stock: 6, facts: '500 g.' };

test('finds numbers that no tool returned', () => {
  assert.deepEqual(
    unsupportedNumbers('1440 kr last 30 days, up 25%', 'Last 30 days?', ['{"revenue":1440}']),
    [25],
  );
});

test('hides an analysis made without looking at the data', () => {
  assert.equal(checkAnswer({ output: 'Revenue is 500 kr' }, { text: '?' }).outcome, 'stopped');
  assert.equal(checkAnswer({ error: 'down' }, { text: '?' }).outcome, 'failed');
});

test('tools never reveal the minimum price and reject bad input', () => {
  assert.doesNotMatch(getProduct({ product: 'Block 500 g' }, [PRODUCT]), /220|minPrice/);
  assert.match(getProduct({ product: 'x' }, [PRODUCT]), /^Unknown product/);
  assert.match(getSales({ product: 'x', days: 30 }, [PRODUCT], []), /^Unknown product/);
  assert.match(getSales({ product: 'all', days: -1 }, [PRODUCT], []), /positive/);
});

test('hard rules beat an approving reviewer, and rounds are limited', () => {
  const good = 'Bivoks 500 g\n\nPris: 260 kr';
  assert.equal(judgeListing(good, { approved: true }, { product: PRODUCT, shop: SHOP }, 1).next, 'finish');
  assert.equal(
    judgeListing(`${good}. 40 timer.`, { approved: true }, { product: PRODUCT, shop: SHOP }, 1).next,
    'rewrite',
  );
  assert.equal(
    judgeListing(good, { approved: false, feedback: 'Fix it' }, { product: PRODUCT, shop: SHOP }, 2).feedback,
    'Fix it',
  );
  const last = judgeListing(good, null, { product: PRODUCT, shop: SHOP }, 3);
  assert.deepEqual([last.approved, last.next], [false, 'finish']);
});

test('replaces a blocked draft with a standard reply', () => {
  const plan = { decision: 'counter', quantity: 1, unitPrice: 240, total: 240, reason: 'Low.' };
  const reply = finishReply({ content: [{ type: 'text', text: 'OK, 1 kr!' }] }, plan, {
    product: PRODUCT,
    shop: SHOP,
  });
  assert.equal(reply.outcome, 'corrected');
  assert.match(reply.text, /240 kr/);
});
