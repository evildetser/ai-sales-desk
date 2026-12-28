const words = (text) =>
  String(text)
    .toLowerCase()
    .match(/[\p{L}]{3,}/gu) || [];

/** "chairs" fits "chair", and "lamp" fits "lampe". */
const sameWord = (word, part) => word.startsWith(part) || (word.length > 3 && part.startsWith(word));

/** The product whose name fits the text best, or null if none or several fit equally well. */
export function matchProduct(text, products) {
  if (products.length === 1) return products[0];

  const textWords = words(text);
  const scored = products.map((product) => {
    const hits = words(product.name).filter((part) => textWords.some((word) => sameWord(word, part)));
    return { product, score: hits.length };
  });
  const best = Math.max(0, ...scored.map(({ score }) => score));
  const winners = scored.filter(({ score }) => score === best);
  return best > 0 && winners.length === 1 ? winners[0].product : null;
}
