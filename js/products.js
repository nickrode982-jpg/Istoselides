// What customers can make and buy by themselves: the pages load this file, the functions import it, so a price is written once.
// Anyone can read it on the live site. price = euros, years = how long one payment lasts, trial = free days before paying.
globalThis.PRODUCTS = {
  menu: { name: 'Κατάλογος με QR', path: 'katalogos', price: 59, years: 1 },
  guide: { name: 'Οδηγός επισκέπτη', path: 'odigos', price: 39, years: 5 },
  cal: { name: 'Ημερολόγιο κρατήσεων', path: 'imerologio', price: 99, years: 1 },
};
globalThis.TRIAL = 14;
