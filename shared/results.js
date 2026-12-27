import { escapeHtml } from './html.js';

// Every workflow ends with one of these. The desk logs them, so results can be counted.
export const OUTCOMES = {
  READY: 'ready',
  CORRECTED: 'corrected',
  HANDED_OVER: 'handed over',
  STOPPED: 'stopped',
  FAILED: 'failed',
};

/** The shape every workflow returns to the desk. */
export function result(outcome, text, note = '') {
  const body = escapeHtml(text).replace(/\n/g, '<br>');
  const small = note ? `<br><br><small>${escapeHtml(note)}</small>` : '';
  return { outcome, text, note, html: `${body}${small}` };
}
