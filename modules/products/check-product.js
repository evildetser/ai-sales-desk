/** Problems with a product from the form. An empty list means it can be saved. */
export function productProblems({ name, listPrice, minPrice, stock, facts }) {
  const problems = [];
  if (!name) problems.push('Name is missing.');
  if (!facts) problems.push('Facts are missing. The AI may only use what you write there.');
  if (!(listPrice > 0)) problems.push('List price must be above 0.');
  if (!(minPrice > 0)) problems.push('Minimum price must be above 0.');
  if (minPrice > listPrice) problems.push('Minimum price is above the list price.');
  if (!Number.isInteger(stock) || stock < 0) problems.push('Stock must be a whole number, 0 or more.');
  return problems;
}
