import { formatKr } from '../../shared/numbers.js';

/** Fixed Norwegian replies, used when the AI draft does not pass the checks. */
export function standardReply(plan, product) {
  const several = plan.quantity > 1;

  switch (plan.decision) {
    case 'accept':
      return `Hei! Ja, det er greit. Prisen blir ${formatKr(plan.total)}${several ? ` for ${plan.quantity} stk` : ''}. Når passer det å hente?`;
    case 'counter':
      return `Hei, og takk for budet! Jeg kan gå ned til ${formatKr(plan.unitPrice)}${several ? ' per stk' : ''}. Passer det for deg?`;
    default:
      return `Hei, og takk for meldingen! Prisen er ${formatKr(product.listPrice)}. Jeg sjekker og kommer tilbake til deg.`;
  }
}
