import assert from 'node:assert/strict';
import { test } from 'node:test';
import { productProblems } from '../../modules/products/check-product.js';
import { countResults } from '../../modules/results/count-results.js';
import { parseSale } from '../../modules/sale/parse-sale.js';
import { readSale } from '../../modules/sale/steps/read-sale.js';
import { stockStatus } from '../../modules/stock/stock-status.js';
import { result } from '../../shared/results.js';
import { summarizeSales } from '../../shared/sales.js';

const NOW = new Date('2026-06-30T12:00:00Z');
const SALES = [
  { soldAt: '2026-06-29', product: 'A', quantity: 2, total: 200 },
  { soldAt: '2026-05-31', product: 'A', quantity: 1, total: 85.5 },
  { soldAt: '2026-06-20', product: 'B', quantity: 1, total: 50 },
  { soldAt: '2026-05-30', product: 'A', quantity: 9, total: 900 },
];

test('sums sales inside the period only', () => {
  assert.deepEqual(summarizeSales(SALES, 'A', 30, NOW), {
    product: 'A',
    days: 30,
    orders: 2,
    units: 3,
    revenue: 285.5,
    averagePrice: 95.17,
  });
  assert.equal(summarizeSales(SALES, 'all', 30, NOW).revenue, 335.5);
  assert.equal(summarizeSales([], 'all', 30, NOW).averagePrice, 0);
});

test('flags products that run out soon', () => {
  const status = (name, stock) => stockStatus({ name, stock }, SALES, NOW);
  assert.deepEqual([status('A', 2).daysLeft, status('A', 2).reorder], [20, true]);
  assert.deepEqual([status('B', 5).daysLeft, status('B', 5).reorder], [150, false]);
  assert.deepEqual([status('C', 4).daysLeft, status('C', 4).reorder], [null, false]);
  assert.equal(status('C', 0).reorder, true);
});

test('reads sale notes', () => {
  assert.deepEqual(parseSale('Sold: 2 for 460'), { quantity: 2, total: 460 });
  assert.deepEqual(parseSale('Solgt: 2 beeswax block 500 g til 460 kr'), { quantity: 2, total: 460 });
  assert.deepEqual(parseSale('Sold: 3 x 227,50'), { quantity: 3, total: 682.5 });
  assert.deepEqual(parseSale('Sold: 5 for 1 200 kr'), { quantity: 5, total: 1200 });
  assert.equal(parseSale('Sold: block'), null);
  assert.equal(parseSale('Sold: 0 for 100'), null);
});

test('reads sale notes in every language', () => {
  assert.deepEqual(parseSale('Sold: 2 chairs for 100 each'), { quantity: 2, total: 200 });
  assert.deepEqual(parseSale('Solgt: 3 for 50 kr per stk'), { quantity: 3, total: 150 });
  assert.deepEqual(parseSale('Продано: 2 за 500 грн за штуку'), { quantity: 2, total: 1000 });
  assert.equal(parseSale('Sold: 10 for 3 for 200'), null);
  assert.deepEqual(parseSale('Sold: 2 chairs for $1,200'), { quantity: 2, total: 1200 });
  assert.deepEqual(parseSale('Verkauft: 2 für 190'), { quantity: 2, total: 190 });
  assert.deepEqual(parseSale('Vendido: 1 silla por 95,50 €'), { quantity: 1, total: 95.5 });
  assert.deepEqual(parseSale('Продано: 3 за 450 грн'), { quantity: 3, total: 450 });
});

test('refuses a sale above stock and warns below the minimum', () => {
  const product = { name: 'A', stock: 3, minPrice: 100 };
  assert.equal(readSale({ text: 'Sold: 4 for 400', product }).status, 'refused');
  const cheap = readSale({ text: 'Sold: 2 for 150', product });
  assert.deepEqual(cheap.stock, { name: 'A', stock: 1 });
  assert.match(cheap.note, /below your minimum/);
});

test('rejects impossible products', () => {
  const good = { name: 'A', listPrice: 100, minPrice: 80, stock: 1, facts: 'x' };
  assert.deepEqual(productProblems(good), []);
  assert.equal(productProblems({ ...good, minPrice: 120 }).length, 1);
  assert.equal(productProblems({ ...good, stock: 1.5 }).length, 1);
  assert.equal(productProblems({ name: '', listPrice: NaN, minPrice: NaN, stock: NaN, facts: '' }).length, 5);
});

test('counts outcomes, most common first', () => {
  const rows = ['ready', 'corrected', 'ready'].map((outcome) => ({ outcome }));
  assert.deepEqual(countResults(rows), [
    ['ready', 2],
    ['corrected', 1],
  ]);
});

test('escapes HTML in every result', () => {
  assert.equal(result('ready', '<b>\nHi', 'a & b').html, '&lt;b&gt;<br>Hi<br><br><small>a &amp; b</small>');
});
