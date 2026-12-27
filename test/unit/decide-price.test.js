import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decidePrice } from '../../modules/reply/decide-price.js';

const product = { listPrice: 260, minPrice: 220, stock: 6 };

function offer(
  amount,
  { quantity = 1, basis = 'each', message = `Kan du ta ${amount} kr?`, ...limits } = {},
) {
  const request = { intent: 'price_offer', quantity, offer_amount: amount, offer_basis: basis };
  return decidePrice(request, { ...product, ...limits }, message);
}

test('accepts an offer at the minimum, counters one krone below it', () => {
  assert.equal(offer(220).decision, 'accept');
  assert.equal(offer(219).decision, 'counter');
});

test('never charges more than the list price', () => {
  assert.equal(offer(300).unitPrice, 260);
});

test('counters halfway between the limits, rounded up to 5 kr', () => {
  assert.equal(offer(100).unitPrice, 240);
  assert.equal(offer(100, { listPrice: 131, minPrice: 122 }).unitPrice, 130);
});

test('rounding never lifts a counter above the list price', () => {
  assert.equal(offer(10, { listPrice: 62, minPrice: 61 }).unitPrice, 62);
});

test('splits a total offer over the quantity', () => {
  const plan = offer(700, { quantity: 3, basis: 'total' });
  assert.equal(plan.decision, 'accept');
  assert.equal(plan.unitPrice, 233.33);
  assert.equal(plan.total, 700);
});

test('hands unclear requests to the seller', () => {
  assert.equal(decidePrice(null, product, '').route, 'seller');
  assert.equal(decidePrice({ intent: 'other' }, product, '').route, 'seller');
  assert.equal(offer(230, { quantity: 1.5 }).route, 'seller');
  assert.equal(offer(230, { quantity: 7 }).route, 'seller');
  assert.equal(offer(230, { quantity: 2, basis: 'unclear' }).route, 'seller');
});

test('does not trust an offer that is missing from the message', () => {
  assert.equal(offer(225, { message: 'Hva er laveste pris?' }).route, 'seller');
});
