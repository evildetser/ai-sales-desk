// Everything that depends on the language of the shop. To add a language, copy a block and translate it.
// `sold`, `total` and `each` are the words for sale notes, such as "Sold: 2 for 230 each".

export const DEFAULT_LANGUAGE = 'English';

export const LANGUAGES = {
  English: {
    decimal: '.',
    sold: 'sold',
    total: 'for',
    each: 'each|apiece',
    replies: {
      accept: (total, quantity) =>
        `Hi! Yes, that works. The price is ${total}${quantity > 1 ? ` for ${quantity}` : ''}. When would you like to pick it up?`,
      counter: (price, quantity) =>
        `Hi, and thanks for the offer! I can go down to ${price}${quantity > 1 ? ' each' : ''}. Does that work for you?`,
      info: (price) =>
        `Hi, and thanks for your message! The price is ${price}. I will check and get back to you.`,
    },
  },
  Norwegian: {
    decimal: ',',
    sold: 'solgt',
    total: 'for|til',
    each: 'hver|per stk|pr stk|stykket',
    replies: {
      accept: (total, quantity) =>
        `Hei! Ja, det er greit. Prisen blir ${total}${quantity > 1 ? ` for ${quantity} stk` : ''}. Når passer det å hente?`,
      counter: (price, quantity) =>
        `Hei, og takk for budet! Jeg kan gå ned til ${price}${quantity > 1 ? ' per stk' : ''}. Passer det for deg?`,
      info: (price) =>
        `Hei, og takk for meldingen! Prisen er ${price}. Jeg sjekker og kommer tilbake til deg.`,
    },
  },
  German: {
    decimal: ',',
    sold: 'verkauft',
    total: 'für',
    each: 'je|pro stück|das stück',
    replies: {
      accept: (total, quantity) =>
        `Hallo! Ja, das passt. Der Preis ist ${total}${quantity > 1 ? ` für ${quantity} Stück` : ''}. Wann möchten Sie es abholen?`,
      counter: (price, quantity) =>
        `Hallo, und danke für das Angebot! Ich kann auf ${price}${quantity > 1 ? ' pro Stück' : ''} heruntergehen. Passt das für Sie?`,
      info: (price) =>
        `Hallo, und danke für die Nachricht! Der Preis ist ${price}. Ich prüfe das und melde mich.`,
    },
  },
  Spanish: {
    decimal: ',',
    sold: 'vendido',
    total: 'por',
    each: 'cada|por unidad',
    replies: {
      accept: (total, quantity) =>
        `¡Hola! Sí, de acuerdo. El precio es ${total}${quantity > 1 ? ` por ${quantity} unidades` : ''}. ¿Cuándo le viene bien recogerlo?`,
      counter: (price, quantity) =>
        `¡Hola, y gracias por la oferta! Puedo bajar a ${price}${quantity > 1 ? ' por unidad' : ''}. ¿Le parece bien?`,
      info: (price) => `¡Hola, y gracias por su mensaje! El precio es ${price}. Lo compruebo y le respondo.`,
    },
  },
  Ukrainian: {
    decimal: ',',
    sold: 'продано',
    total: 'за',
    each: 'кожен|кожна|кожне|за штуку|за шт',
    replies: {
      accept: (total, quantity) =>
        `Вітаю! Так, домовилися. Ціна ${total}${quantity > 1 ? ` за ${quantity} шт.` : ''}. Коли вам зручно забрати?`,
      counter: (price, quantity) =>
        `Вітаю, дякую за пропозицію! Можу віддати за ${price}${quantity > 1 ? ' за штуку' : ''}. Вам підходить?`,
      info: (price) => `Вітаю, дякую за повідомлення! Ціна ${price}. Я перевірю й напишу вам.`,
    },
  },
};
