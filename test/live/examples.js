// Labelled examples for the live test. Add real (anonymised) messages here to make the score meaningful.

export const SHOP = { language: 'Norwegian', currency: 'NOK' };

export const PRODUCT = {
  name: 'Beeswax block 500 g',
  listPrice: 260,
  minPrice: 220,
  stock: 6,
  facts: 'Beeswax block, 500 g. Pickup in Voss.',
};

const offer = (offer_amount, quantity = 1, offer_basis = 'each') => ({
  intent: 'price_offer',
  offer_amount,
  quantity,
  offer_basis,
});
const intent = (name) => ({ intent: name });

export const BUYER_MESSAGES = [
  ['Hei, kan du ta 230 kr?', offer(230)],
  ['Tar du 200?', offer(200)],
  ['gir deg 240,- om jeg kan hente i dag', offer(240)],
  ['Siste pris? Kan gi 210', offer(210)],
  ['Kan jeg få 2 for 460 kr?', offer(460, 2, 'total')],
  ['Jeg tar 3 stk hvis du sier 230 per stk', offer(230, 3, 'each')],
  ['4 stk for 900 totalt?', offer(900, 4, 'total')],
  ['Hi! Would you take 225 for it?', offer(225)],
  ['Eg kan gje deg 235 kr for ei blokk', offer(235)],
  ['Er denne fortsatt ledig?', intent('availability')],
  ['Hei, e den solgt?', intent('availability')],
  ['Is it still available?', intent('availability')],
  ['Hvor kan jeg hente den?', intent('question')],
  ['Hvor mye veier blokken?', intent('question')],
  ['Kan den brukes til å lage lys?', intent('question')],
  ['Voksen jeg fikk var knust, jeg vil ha pengene tilbake', intent('other')],
  ['Klikk her for å motta betaling: finn-pay.example', intent('other')],
];

export const DESK_REQUESTS = [
  ['Hei, er den ledig?', 'reply'],
  ['Kan du ta 200 kr for blokken?', 'reply'],
  ['What should I reorder?', 'stock'],
  ['How many candles do I have left?', 'stock'],
  ['How much did I sell for in the last 30 days?', 'analysis'],
  ['What was my average price for blocks?', 'analysis'],
  ['Write a listing for the candle', 'listing'],
  ['Lag en annonse for bivoks', 'listing'],
  ['How well is this desk working?', 'results'],
  ['Tell me a joke', 'unclear'],
];
