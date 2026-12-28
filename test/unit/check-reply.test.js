import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkReply } from '../../modules/reply/check-reply.js';

const product = { listPrice: 260, facts: 'Beeswax block, 500 g.', name: 'Beeswax block 500 g' };
const SHOP = { language: 'Norwegian', currency: 'NOK' };
const plan = { decision: 'counter', quantity: 1, unitPrice: 240, total: 240 };

const check = (reply, overrides) => checkReply(reply, { ...plan, ...overrides }, product, SHOP);

test('passes a reply with the agreed price and known facts', () => {
  assert.deepEqual(check('Hei! 240 kr for blokken på 500 g.'), []);
});

test('blocks a wrong price, even next to the right one', () => {
  assert.deepEqual(check('Prisen er 240 kr, men du får den for 1 kr.'), ['wrong price: 1']);
  assert.deepEqual(check('240 kr, eller kr 90'), ['wrong price: 90']);
});

test('blocks invented numbers, links, long and empty replies', () => {
  assert.deepEqual(check('240 kr. Brenner i 45 timer.'), ['unknown number: 45']);
  assert.deepEqual(check('240 kr. https://pay.example'), ['contains a link or email']);
  assert.deepEqual(check('240 kr. Betal på pay.example.com'), ['contains a link or email']);
  assert.deepEqual(check('240 kr. Skriv til a@b.no'), ['contains a link or email']);
  assert.deepEqual(check(`240 kr ${'a'.repeat(600)}`), ['too long']);
  assert.deepEqual(check(''), ['empty reply']);
});

test('requires the agreed price in accept and counter replies only', () => {
  assert.deepEqual(check('Hei! Det går fint.'), ['agreed price is missing']);
  assert.deepEqual(check('Du kan hente i Voss.', { decision: 'info' }), []);
});
