import { DEFAULT_LANGUAGE, LANGUAGES } from '../../shared/languages.js';
import { formatMoney } from '../../shared/money.js';

/** Fixed replies in the language of the shop, used when the AI draft does not pass the checks. */
export function standardReply(plan, product, shop) {
  const { replies } = LANGUAGES[shop?.language] ?? LANGUAGES[DEFAULT_LANGUAGE];
  if (plan.decision === 'accept') return replies.accept(formatMoney(plan.total, shop), plan.quantity);
  if (plan.decision === 'counter') return replies.counter(formatMoney(plan.unitPrice, shop), plan.quantity);
  return replies.info(formatMoney(product.listPrice, shop));
}
