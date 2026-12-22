# Κατώφλι

Η σελίδα του Κατωφλιού: στατικά αρχεία, χωρίς build. Ανοίγει όπως είναι σε GitHub Pages. Σε Netlify δουλεύουν επιπλέον οι σύντομες διευθύνσεις, οι πληρωμές, τα μηνύματα και το γραφείο.

## Τι υπάρχει

| Φάκελος | Τι είναι |
|---|---|
| `index.html`, `home.css`, `js/home.js` | Η αρχική: ιστοσελίδες, τιμές, πρόσθετα, επικοινωνία |
| `katalogos/` `odigos/` `imerologio/` | Κατάλογος με QR, οδηγός επισκέπτη, ημερολόγιο κρατήσεων. Τα τρία μοιράζονται το `js/build.js` |
| `p/` | Η σελίδα που βλέπει ο πελάτης του πελάτη. `imerologio/embed.js` τη βάζει μέσα σε άλλη ιστοσελίδα |
| `elegxos/` `ektyposi/` `promitheia/` `telos/` `piata/` | Έλεγχος σελίδας, κάρτες για εκτύπωση, και υπολογισμοί |
| `synergates/` `oroi/` `en/` | Συνεργάτες, όροι και απόρρητο, αγγλική σελίδα |
| `grafeio/` | Το γραφείο: πελάτες, μηνύματα, κωδικοί, επισκέψεις, προσκλήσεις |
| `netlify/` | Οι λειτουργίες του server. Τα δεδομένα μένουν στα Netlify Blobs |
| `deigmata/` | Τα οκτώ δείγματα |

## Ρυθμίσεις

- **Στοιχεία επικοινωνίας:** `me.js`.
- **Τιμές και διάρκεια των τριών προϊόντων:** `js/products.js`. Αν αλλάξουν, αλλάξτε και τα κείμενα· το `npm test` δείχνει ποια έμειναν πίσω.
- **Πιάτα:** `js/dishes.js`, μετά `node test/piata.mjs` για να ενημερωθεί το `piata/`.
- **Ποσά του τέλους ανθεκτικότητας:** `js/tools.js` και ο πίνακας στο `telos/index.html`.

## Στο Netlify

Στα Environment variables μπαίνουν, ποτέ μέσα στα αρχεία:

| Όνομα | Τι είναι |
|---|---|
| `ADMIN_PASSWORD` | Ο κωδικός του γραφείου, από 8 χαρακτήρες. Βάλτε μεγάλο και τυχαίο |
| `STRIPE_KEY` | `sk_test_…` για δοκιμές, `sk_live_…` για αληθινές πληρωμές. Χωρίς αυτό φαίνεται μόνο «Κατάθεση ή IRIS» |
| `MAIL_USER`, `MAIL_PASS` | Email και κωδικός εφαρμογής, για ειδοποιήσεις. Προαιρετικά `MAIL_HOST`, `MAIL_PORT` |

Μετά ανοίξτε το `/grafeio/`.

Αν η τελική διεύθυνση δεν είναι `nickrode982-jpg.github.io/Istoselides`, αλλάξτε την σε `canonical`, `og:url`, `og:image`, `sitemap.xml` και `robots.txt`:

```bash
grep -rl 'nickrode982-jpg.github.io/Istoselides' --include=*.html --include=*.xml --include=robots.txt . | grep -v node_modules | xargs sed -i 's#https://nickrode982-jpg.github.io/Istoselides/#https://ΝΕΑ-ΔΙΕΥΘΥΝΣΗ/#g'
```

## Δοκιμές

```bash
npm install
npm test
```
