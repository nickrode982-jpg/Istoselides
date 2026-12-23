// The businesses: what each costs (euro, VAT included) and how long a trial lasts. keep: years that a paid order of files stays up, if more than one. Read by the pages and by the server.
globalThis.PRODUCTS = {
  kalesma: { brand: 'Βουλοκέρι', name: 'Σφραγισμένη πρόσκληση με απαντήσεις καλεσμένων', price: 49, trial: 14, own: '/voulokeri/ftiakse/' },
  nyxta: { brand: 'Εκείνη τη νύχτα', name: 'Ο ουρανός μιας νύχτας, αρχεία για εκτύπωση', price: 19, trial: 30, own: '/nyxta/', files: true },
  etiketa: { brand: 'Ετικέτα', name: 'Ετικέτα προϊόντος, αρχεία για τον τυπογράφο', price: 59, trial: 60, own: '/etiketa/', files: true },
  icho: { brand: 'Ηχώ', name: 'Μια φωνή σε χαρτί, με QR που την παίζει', price: 24, trial: 30, keep: 3, own: '/icho/', files: true },
  orizontios: { brand: 'Οριζοντίως', name: 'Προσωπικό σταυρόλεξο, για χαρτί και κινητό', price: 14, trial: 30, own: '/orizontios/', files: true },
  dekatos: { brand: 'Δέκατος', name: 'Κάρτα με σφραγίδες για έναν χρόνο', price: 79, years: 1, trial: 30, own: '/dekatos/ftiakse/' },
};
