// Everything about this client in one place: the pages load it, the functions import it.
// Anyone can read this file on the live site, so no password, key, IBAN or private email here.
globalThis.CLIENT = {
  name: 'Villa Alismari',
  phone: '+30 210 000 0000', // written the same way in the pages and emails, where it becomes a link
  address: { el: 'Παράδειγμα 1, Νάξος', en: 'Example 1, Naxos' },
  welcome: { el: 'Σας περιμένουμε στη Νάξο', en: 'See you on Naxos' }, // heading of the confirmation email, e.g. «Σας περιμένουμε στην Πάργα»
  arrive: '15:00',
  leave: '11:00',
  // One entry per type of room, not per room: how many of each is set in the panel. id: latin letters only, and never changed after the first booking.
  // prices: [low, mid, high] per night, 10 to 2000. few: a lower price for up to so many guests; leave it out if there is none.
  // photo: [jpg or png file, Greek description, English description], for the email; leave it out if there is none.
  rooms: [
    { id: 'studio', el: 'Στούντιο', en: 'Studio', max: 2, prices: [70, 90, 130], photo: ['img/studio.jpg', 'Το στούντιο', 'The studio'] },
    { id: 'villa', el: 'Βίλα', en: 'Villa', max: 6, prices: [180, 240, 380], photo: ['img/hero.jpg', 'Η βίλα', 'The villa'] },
  ],
  // January to December: 0 low, 1 mid, 2 high; then what the three are called
  seasons: { months: [0, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0], el: ['Οκτ–Μάι', 'Ιούν, Σεπ', 'Ιούλ–Αύγ'], en: ['Oct–May', 'Jun, Sep', 'Jul–Aug'] },
};
if (globalThis.document) addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-c]').forEach(e => { e.textContent = CLIENT[e.dataset.c]; });
  if (!document.title.includes(CLIENT.name)) document.title += ' · ' + CLIENT.name;
});
