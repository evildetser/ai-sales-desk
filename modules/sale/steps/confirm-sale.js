/** Node "Confirm sale": hands the prepared text back to the desk. */
export function confirmSale({ outcome, text, note, html }) {
  return { outcome, text, note, html };
}
