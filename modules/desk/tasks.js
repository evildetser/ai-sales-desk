import { LANGUAGES } from '../../shared/languages.js';

// The workflows the desk can start. The AI may suggest only tasks with `ai: true`.

export const TASKS = {
  reply: { title: 'Reply to the buyer', ai: true, needsProduct: true },
  stock: { title: 'Stock report', ai: true, needsProduct: false },
  analysis: { title: 'Sales answer', ai: true, needsProduct: false },
  listing: { title: 'Product listing', ai: true, needsProduct: true },
  results: { title: 'Desk results', ai: true, needsProduct: false },
  // Recording a sale changes data, so only the seller can start it, by writing "Sold:".
  sale: { title: 'Sale', ai: false, needsProduct: true },
};

const SOLD = Object.values(LANGUAGES).map(({ sold }) => sold);
const SALE_NOTE = new RegExp(`^\\s*(${SOLD.join('|')}):`, 'i');

export const isSaleNote = (text) => SALE_NOTE.test(text);

export function acceptSuggestion(suggestion) {
  const task = suggestion?.task;
  return Object.hasOwn(TASKS, task ?? '') && TASKS[task].ai ? task : 'unclear';
}
