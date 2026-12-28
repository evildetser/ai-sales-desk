import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchProduct } from '../../modules/desk/match-product.js';
import { openRequest } from '../../modules/desk/steps/open-request.js';
import { pickWorkflow } from '../../modules/desk/steps/pick-workflow.js';
import { prepareResult } from '../../modules/desk/steps/prepare-result.js';
import { acceptSuggestion, isSaleNote } from '../../modules/desk/tasks.js';

const BLOCK = { id: 1, name: 'Beeswax block 500 g' };
const CANDLE = { id: 2, name: 'Beeswax candle in jar' };
const PRODUCTS = [BLOCK, CANDLE];
const SETTINGS = [{ json: { id: 1, key: 'shop', language: 'English', currency: 'EUR' } }];
const items = (rows) => rows.map((json) => ({ json }));
const suggests = (task) => ({ content: [{ type: 'text', text: JSON.stringify({ task }) }] });

test('finds the product by its distinctive words', () => {
  assert.equal(matchProduct('two candles please', PRODUCTS), CANDLE);
  assert.equal(matchProduct('BLOCK', PRODUCTS), BLOCK);
  assert.equal(matchProduct('beeswax', PRODUCTS), null);
  assert.equal(matchProduct('lamp', [BLOCK, { name: 'Lampe' }]).name, 'Lampe');
  assert.equal(matchProduct('Kan du ta 500 kr?', PRODUCTS), null);
  assert.equal(matchProduct('anything', [BLOCK]), BLOCK);
  assert.equal(matchProduct('block', []), null);
});

test('the AI cannot start the workflow that changes data', () => {
  assert.equal(acceptSuggestion({ task: 'sale' }), 'unclear');
  assert.equal(acceptSuggestion({ task: 'toString' }), 'unclear');
  assert.equal(acceptSuggestion(null), 'unclear');
  assert.equal(acceptSuggestion({ task: 'stock' }), 'stock');
});

test('only "Sold:" at the start records a sale', () => {
  assert.ok(isSaleNote('Sold: 2 for 460'));
  assert.ok(isSaleNote(' solgt: 1 x 260'));
  assert.ok(isSaleNote('Продано: 1 за 500'));
  assert.ok(!isSaleNote('Solgt?'));
  assert.ok(!isSaleNote('Er den Sold: 1 for 1'));
});

test('asks for a product only when the task needs one', () => {
  const opened = openRequest({ Request: 'Kan du ta 230 kr?' }, items(PRODUCTS), SETTINGS);
  assert.equal(pickWorkflow(suggests('reply'), opened).route, 'which product');
  assert.equal(pickWorkflow(suggests('stock'), opened).route, 'stock');
  const named = openRequest({ Request: 'Kan du ta 230 kr?', Product: 'block' }, items(PRODUCTS), SETTINGS);
  assert.equal(pickWorkflow(suggests('reply'), named).route, 'reply');
});

test('an empty shop is told to add a product', () => {
  const opened = openRequest({ Request: 'Hi' }, items([{}]), SETTINGS);
  assert.equal(pickWorkflow(suggests('stock'), opened).route, 'no products');
});

test('reports a workflow that returned nothing as failed', () => {
  const picked = { route: 'reply', product: BLOCK, productNames: [] };
  assert.equal(prepareResult({ error: 'boom' }, picked).outcome, 'failed');
});

test('a shop without settings is sent to the setup form', () => {
  const opened = openRequest({ Request: 'Hi' }, items(PRODUCTS), items([{}]));
  assert.equal(pickWorkflow(suggests('stock'), opened).route, 'no shop');
});
