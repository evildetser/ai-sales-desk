import { CURRENCIES, DEFAULT_CURRENCY } from '../../../shared/currencies.js';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../../../shared/languages.js';
import { OUTCOMES, result } from '../../../shared/results.js';

/** Node "Read settings": the settings row and the text for the last page. */
export function readSettings(form) {
  const language = LANGUAGES[form['Language']] ? form['Language'] : DEFAULT_LANGUAGE;
  const currency = CURRENCIES[form['Currency']] ? form['Currency'] : DEFAULT_CURRENCY;
  return {
    title: 'Your shop is ready',
    row: { key: 'shop', language, currency },
    ...result(
      OUTCOMES.READY,
      `Replies in ${language}, prices in ${currency}.\nNext: open the Products form.`,
    ),
  };
}
