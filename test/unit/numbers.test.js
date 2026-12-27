import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findNumbers, findPrices } from '../../shared/numbers.js';

test('finds plain, decimal and thousand-separated numbers', () => {
  assert.deepEqual(findNumbers('2 stk for 1 200 kr'), [2, 1200]);
  assert.deepEqual(findNumbers('1.200 eller 227,50'), [1200, 227.5]);
  assert.deepEqual(findNumbers('ingen tall'), []);
});

test('finds prices in the ways Norwegians write them', () => {
  assert.deepEqual(
    findPrices('230 kr, kr 240, 250kr, 260,-, 270 kroner, 280 NOK'),
    [230, 240, 250, 260, 270, 280],
  );
  assert.deepEqual(findPrices('2 stk i Voss'), []);
});
