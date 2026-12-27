/** Number of requests per outcome, most common first. */
export function countResults(rows) {
  const counts = {};
  for (const { outcome } of rows) counts[outcome] = (counts[outcome] ?? 0) + 1;
  return Object.entries(counts).sort(([, a], [, b]) => b - a);
}
