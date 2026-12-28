import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findPrices, formatMoney } from '../../shared/money.js';
import { findNumbers } from '../../shared/numbers.js';

const SHOP = { language: 'Norwegian', currency: 'NOK' };

test('finds plain, decimal and thousand-separated numbers', () => {
  assert.deepEqual(findNumbers('2 stk for 1 200 kr'), [2, 1200]);
  assert.deepEqual(findNumbers('1.200 eller 227,50'), [1200, 227.5]);
  assert.deepEqual(findNumbers('ingen tall'), []);
});

test('finds prices in the ways people write them', () => {
  assert.deepEqual(
    findPrices('230 kr, kr 240, 250kr, 260,-, 270 kroner, 280 NOK', SHOP),
    [230, 240, 250, 260, 270, 280],
  );
  assert.deepEqual(findPrices('2 stk i Voss', SHOP), []);
});

test('understands other currencies', () => {
  const us = { language: 'English', currency: 'USD' };
  assert.deepEqual(findPrices('$1,200 or 95.50 dollars, 3 chairs', us), [1200, 95.5]);
  assert.deepEqual(findPrices('1.200 € oder EUR 95', { currency: 'EUR' }), [1200, 95]);
  assert.deepEqual(findPrices('500 грн або 450 ₴', { currency: 'UAH' }), [500, 450]);
});

test('writes prices the way the shop does', () => {
  assert.equal(formatMoney(227.5, SHOP), '227,50 kr');
  assert.equal(formatMoney(227.5, { language: 'English', currency: 'USD' }), '$227.50');
  assert.equal(formatMoney(95, null), '95 €');
});
