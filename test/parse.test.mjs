// The pasted menu, in the ways people really write one: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/doc.js';
import '../js/dishes.js';
const { parse, find } = globalThis.DISHES;
// «Κατηγορία: Πιάτο 4.5 | Πιάτο 6kg (περιγραφή)»
const flat = s => parse(s).map(g => `${g.n.el}: ${g.i.map(i => `${i.n.el} ${i.p}${i.kg ? 'kg' : ''}${i.d.el ? ` (${i.d.el})` : ''}`).join(' | ')}`);

const CASES = [
  ['sizes in brackets, one or two on a line', 'ΤΗΣ ΩΡΑΣ\nΑρνί (½ κιλό) 16€ (1 κιλό) 30€\nΛουκουμάδες (6 τεμ.) 4€ (12 τεμ.) 7€\nΚοτόπουλο (½ κιλό) 9€', ['Της ώρας: Αρνί (μισό κιλό) 16 | Αρνί (1 κιλό) 30 | Λουκουμάδες (6 τεμ) 4 | Λουκουμάδες (12 τεμ) 7 | Κοτόπουλο (½ κιλό) 9']],
  ['wine by the quarter, half and whole, pieces in short, and E with a dot or small', 'ΚΡΑΣΙΑ\nΚόκκινο ¼ κιλό 3€ ½ κιλό 5€ 1 κιλό 9€\nΛευκό 1/4 λίτρο 3€ 1/2 λίτρο 5€\nΤσίπουρο 1/4 κιλό 6 μισό κιλό 11\nΑρνί ¼ κιλό 8\nΛουκουμάδες 6 τμχ 4€ 12 τμχ 7€\nΠοικιλία για 2 άτομα 14€ για 4 άτομα 26€\nΧόρτα 7Ε.\nΦέτα 5ε', ['Κρασιά: Κόκκινο (τέταρτο κιλό) 3 | Κόκκινο (μισό κιλό) 5 | Κόκκινο (1 κιλό) 9 | Λευκό (τέταρτο λίτρο) 3 | Λευκό (μισό λίτρο) 5 | Τσίπουρο (τέταρτο κιλό) 6 | Τσίπουρο (μισό κιλό) 11 | Αρνί τέταρτο κιλό 8 | Λουκουμάδες (6 τμχ) 4 | Λουκουμάδες (12 τμχ) 7 | Ποικιλία (2 άτομα) 14 | Ποικιλία (4 άτομα) 26 | Χόρτα 7 | Φέτα 5']],
  ['half a kilo is no price per kilo, scoops and pieces are sizes, and E may stand for €', 'ΤΗΣ ΩΡΑΣ\nΚοντοσούβλι ½ κιλό 16€\nΠαϊδάκια ½ κιλό 16 1 κιλό 30\nΓύρος 28€ το κιλό\nΠαγωτό 1 μπάλα 2€ 2 μπάλες 3,50€\nΝτομάτα 4Ε\nΡόκα 5,5 E', ['Της ώρας: Κοντοσούβλι μισό κιλό 16 | Παϊδάκια (μισό κιλό) 16 | Παϊδάκια (1 κιλό) 30 | Γύρος 28kg | Παγωτό (1 μπάλα) 2 | Παγωτό (2 μπάλες) 3.5 | Ντομάτα 4 | Ρόκα 5.5']],
  ['volumes and sizes with a price each, and codes in odd places', 'ΜΠΥΡΕΣ\nFix 0,33 3 | 0,5 4,50\nMythos 330ml 3 500ml 4\nΚρασί χύμα 1/4 3 1/2 6 1lt 11\nΠΙΤΣΕΣ\nΜαργαρίτα μικρή 7 μεσαία 9 οικογενειακή 14\nΠεπερόνι 8,50 - 11 - 15 (1,7)\nΚολοκυθάκια 6,5 αλ 1,3\nΤσιπούρα 14 (4) 400γρ\nPancakes 6 1-3-7 με μέλι\nΑρνί 14€ 7\nΣπανακόπιτα 3,50 | 1 | 7\nΜπουγάτσα 3 – 1,7', ['Μπίρες: Fix (0,33lt) 3 | Fix (0,5lt) 4.5 | Mythos (330ml) 3 | Mythos (500ml) 4 | Κρασί χύμα (¼) 3 | Κρασί χύμα (½) 6 | Κρασί χύμα (1lt) 11', 'Πίτσες: Μαργαρίτα (μικρή) 7 | Μαργαρίτα (μεσαία) 9 | Μαργαρίτα (οικογενειακή) 14 | Πεπερόνι 8.5 (ή 11 € ή 15 €) | Κολοκυθάκια 6.5 | Τσιπούρα 400γρ 14 | Pancakes με μέλι 6 | Αρνί 14 | Σπανακόπιτα 3.5 | Μπουγάτσα 3']],
  ['the same codes written in eight more ways', 'ΠΙΤΕΣ\nΤυρόπιτα 3,5 1;3;7\nΚρεατόπιτα 4 1+3+7\nΚολοκυθόπιτα 4 1 3 7\nΛουκουμάδες 5 {1,3}\nΜουσακάς 9 αλλ. 1,3,7\nΓεμιστά 7,50 (Α:1,7)\nΣαρδέλες 9 Α1 Α4\nΚαλαμάρι 11,00 ¹⁴\nΜαργαρίτα 8 12 16\nΜενού Α: 12\nΚαρυδόπιτα 4,5 1,3,8\nΑλλεργιογόνα: 1. Γλουτένη 3. Αυγά 7. Γάλα', ['Πίτες: Τυρόπιτα 3.5 | Κρεατόπιτα 4 | Κολοκυθόπιτα 4 | Λουκουμάδες 5 | Μουσακάς 9 | Γεμιστά 7.5 | Σαρδέλες 9 | Καλαμάρι 11 | Μαργαρίτα 8 (ή 12 € ή 16 €) | Μενού Α 12 | Καρυδόπιτα 4.5']],
  ['codes after a whole price, with a last dot, after a star or by the kilo', 'ΚΑΦΕΔΕΣ\nΕσπρέσο 2 1/7\nΦρέντο 2,5 1/3/7\nΜουσακάς 9 1.3.7\nΤζατζίκι 4,50 7.\nΣοκολάτα 3,50 1 . 3 . 7\nΣυναγρίδα 45 το κιλό (4)\nΓαύρος* 9 (4)\nΚρέπα 9 ευρώ με 3 σάλτσες\nΤηγανιά 9 χωρίς γλουτένη', ['Καφέδες: Εσπρέσο 2 | Φρέντο 2.5 | Μουσακάς 9 | Τζατζίκι 4.5 | Σοκολάτα 3.5 | Συναγρίδα 45kg | Γαύρος* 9 | Κρέπα 9 (με 3 σάλτσες) | Τηγανιά 9 (χωρίς γλουτένη)']],
  ['codes with dots, dashes or slashes', 'ΜΑΓΕΙΡΕΥΤΑ\nΜουσακάς 9,00 1.3.7\nΠαστίτσιο 8,50 1-3-7\nΓαύρος 9,00 1/3/7\nΡύζι 4 € 1-3\nΜαργαρίτα 8/10/12\nΦάβα 5,00 - 7,00', ['Μαγειρευτά: Μουσακάς 9 | Παστίτσιο 8.5 | Γαύρος 9 | Ρύζι 4 | Μαργαρίτα 8 (ή 10 € ή 12 €) | Φάβα 5 (ή 7 €)']],
  ['codes and notes together, in any order', 'Κόκορας 11 1,9\nΤέσσερα τυριά 9,50/12/15 1,7\nΚαλαμάρι 12 (κατεψ.) (14)\nΓαρίδες 14 (2) (κατεψυγμένες)\nΑστακός 90€ το κιλό (2)\nΡετσίνα 500ml 5 12\nΟύζο 200ml 7 (θειώδη)\nΨάρι σούπα 10 (4,9) από 2 άτομα', ['Κατάλογος: Κόκορας 11 | Τέσσερα τυριά 9.5 (ή 12 € ή 15 €) | Καλαμάρι 12 (κατεψ.) | Γαρίδες 14 (κατεψυγμένες) | Αστακός 90kg | Ρετσίνα (500ml) 5 (ή 12 €) | Ούζο 200ml 7 (θειώδη) | Ψάρι σούπα 10 (από 2 άτομα)']],
  ['a number of people is not a price', 'Ποικιλία για 2 με ούζο\n18\nΤηγανιά για 2 με πατάτες\n16', ['Κατάλογος: Ποικιλία για 2 με ούζο 18 | Τηγανιά για 2 με πατάτες 16']],
  ['some prices alone on their line and some not', 'Τζατζίκι\n4\nΦάβα 5\nΧόρτα 6\nΣαγανάκι\n7\n- 2 -\nΣελίδα 3', ['Κατάλογος: Τζατζίκι 4 | Φάβα 5 | Χόρτα 6 | Σαγανάκι 7']],
  ['the asterisk of frozen dishes stays, wherever it stood', 'Γαύρος 9 *\nΚαλαμαράκια 12* (κατεψυγμένα)\nΧταπόδι 12 με σάλτσα*', ['Κατάλογος: Γαύρος* 9 | Καλαμαράκια* 12 (κατεψυγμένα) | Χταπόδι* 12 (με σάλτσα)']],
  ['a size or a kind in one letter stays, a size in ml is no price', 'Καφές 2€ (S)\nΚαφές 3€ (L)\nΣουβλάκι €3 (χοιρινό)\nΜουσακάς 9€ (1, 3 και 7)', ['Κατάλογος: Καφές 2 (S) | Καφές 3 (L) | Σουβλάκι 3 (χοιρινό) | Μουσακάς 9']],
  ['numbers of allergens without a bracket', 'Μουσακάς 9 1,3,7\nΠαστίτσιο 8 1,3,7\nΓεμιστά 7 1,3\nΠράσινη 6 (8,11) *\nΚρασί 4 12', ['Κατάλογος: Μουσακάς 9 | Παστίτσιο 8 | Γεμιστά 7 | Πράσινη* 6 | Κρασί 4 (ή 12 €)']],
  ['a price in the middle, and three sizes', 'Καρυδόπιτα 5 (1,3,8) με παγωτό\nΚαφές 2,5 με γάλα\nΜαργαρίτα 8/10/12\nΜπακλαβάς 4 € 1, 8', ['Κατάλογος: Καρυδόπιτα 5 (με παγωτό) | Καφές 2.5 (με γάλα) | Μαργαρίτα 8 (ή 10 € ή 12 €) | Μπακλαβάς 4']],
  ['the numbers of the pages are not prices', 'Ταβέρνα Το Κύμα\n1\nΟρεκτικά\nΤζατζίκι 4\nΦάβα 5\n2\nΨητά\nΠαϊδάκια 12', ['Ορεκτικά: Τζατζίκι 4 | Φάβα 5', 'Ψητά: Παϊδάκια 12']],
  ['two prices, each on its own line', 'Ούζο\n3\n5\nΝερό 1', ['Κατάλογος: Ούζο 3 (ή 5 €) | Νερό 1']],
  ['numbers of allergens after the price are not the price', 'Μουσακάς 9 (1,3,7)\nΦάβα 5 (9)\nΤζατζίκι 4,50€ [7]\nΓαρίδες 14€ (6 τεμ.)', ['Κατάλογος: Μουσακάς 9 | Φάβα 5 | Τζατζίκι 4.5 | Γαρίδες 14 (6 τεμ.)']],
  ['a drink with its kinds in brackets', 'Τσάι 2,5\nΣοκολάτα 3,5 (ζεστή ή κρύα)', ['Κατάλογος: Τσάι 2.5 | Σοκολάτα 3.5 (ζεστή ή κρύα)']],
  ['prices alone on their lines without a sign', 'ΟΡΕΚΤΙΚΑ\n\nΤζατζίκι\n4\n\nΤυροκαυτερή\n4,5\n\nΓΛΥΚΑ\n\nΚαρυδόπιτα\n4', ['Ορεκτικά: Τζατζίκι 4 | Τυροκαυτερή 4.5', 'Γλυκά: Καρυδόπιτα 4']],
  ['prices in words under names in two alphabets', 'ΠΟΤΑ\nΝερό\n1 ευρώ\nMythos\n4 ευρώ\nΚρασί\n6 ευρώ\nCorona\n5 ευρώ', ['Ποτά: Νερό 1 | Mythos 4 | Κρασί 6 | Corona 5']],
  ['a menu in a message, with its greeting', 'καλησπερα σας στελνω τον καταλογο\nτζατζικι 4 ευρω\nφετα 4 ευρω\nευχαριστω', ['Κατάλογος: τζατζικι 4 | φετα 4']],
  ['two prices without a word for each', 'ΚΑΦΕΔΕΣ\nEspresso 2 / 2,5\nCappuccino 3/3,5', ['Καφέδες: Espresso 2 (ή 2,50 €) | Cappuccino 3 (ή 3,50 €)']],
  ['a line said of all the dishes above it', 'ΤΥΛΙΧΤΑ\nΧαλούμι 4,00\n(όλα τα τυλιχτά με ντομάτα και τζατζίκι)\nEXTRA\n+ έξτρα αυγό 1,5€', ['Τυλιχτά: Χαλούμι 4', 'Extra: έξτρα αυγό 1.5']],
  ['a wine by the glass and by the bottle', 'ΕΡΥΘΡΑ\nΞινόμαυρο 2019 ποτήρι 5€ φιάλη 20€', ['Ερυθρά: Ξινόμαυρο 2019 (ποτήρι) 5 | Ξινόμαυρο 2019 (φιάλη) 20']],
  ['sizes in the names of a list on one line', 'Ποτά: Εσπρέσο διπλός 2,50€, Νερό μεγάλο 14,50€', ['Ποτά: Εσπρέσο (διπλός) 2.5 | Νερό (μεγάλο) 14.5']],
  ['a table with what is in the dish', 'Πιάτο\tΥλικά\tΤιμή\nΟΡΕΚΤΙΚΑ\t\t\nΤζατζίκι\tμε σκόρδο\t4,00\nΣαγανάκι\tΦρέσκο κεφαλοτύρι\t6,50\nΣΑΛΑΤΕΣ\t\t\nΧωριάτικη\tντομάτα, φέτα\t8,00', ['Ορεκτικά: Τζατζίκι 4 (με σκόρδο) | Σαγανάκι 6.5 (Φρέσκο κεφαλοτύρι)', 'Σαλάτες: Χωριάτικη 8 (ντομάτα, φέτα)']],
  ['a table with the category in every row', 'Κατηγορία\tΠιάτο\tΤιμή\nΟρεκτικά\tΤζατζίκι\t4\nΟρεκτικά\tΦέτα\t5\nΣαλάτες\tΧωριάτικη\t8', ['Ορεκτικά: Τζατζίκι 4 | Φέτα 5', 'Σαλάτες: Χωριάτικη 8']],
  ['a file with semicolons', 'Τζατζίκι;4,00\nΦέτα;5,00', ['Κατάλογος: Τζατζίκι 4 | Φέτα 5']],
  ['Greek, English and price on three lines', 'ΟΡΕΚΤΙΚΑ / STARTERS\nΤζατζίκι\nTzatziki\n4,00€\nΦέτα ψητή\nGrilled feta\n6,00€', ['Ορεκτικά: Τζατζίκι 4 | Φέτα ψητή 6']],
  ['numbered sections and dishes', '1) ΟΡΕΚΤΙΚΑ\n1.1 Τζατζίκι 4,00\n1.2 Τυροκαυτερή 4,50\n2) ΣΑΛΑΤΕΣ\n2.1 Χωριάτικη 8,00', ['Ορεκτικά: Τζατζίκι 4 | Τυροκαυτερή 4.5', 'Σαλάτες: Χωριάτικη 8']],
  ['one price over a list, the old price in brackets, the price of the day in capitals', 'Κοκτέιλ 10€\nMojito\nAperol Spritz\n\nΨάρια\nΤσιπούρα 18€ (από 22€)\nΣαργός......ΤΙΜΗ ΗΜΕΡΑΣ', ['Κοκτέιλ: Mojito 10 | Aperol Spritz 10', 'Ψάρια: Τσιπούρα 18 | Σαργός null (ΤΙΜΗ ΗΜΕΡΑΣ)']],
  ['house wine by the size, no price lost', 'ΚΡΑΣΙΑ\nΧύμα κρασί μισόκιλο 5€ κιλό 9€\nΚρασί λευκό τέταρτο 3€ μισό 5€ κιλό 9€\nΡετσίνα μισό λίτρο 5€, ένα λίτρο 9€\nΡοζέ ένα κιλό 9€', ['Κρασιά: Χύμα κρασί (μισόκιλο) 5 | Χύμα κρασί (κιλό) 9 | Κρασί λευκό (τέταρτο) 3 | Κρασί λευκό (μισό) 5 | Κρασί λευκό (κιλό) 9 | Ρετσίνα (μισό λίτρο) 5 | Ρετσίνα (ένα λίτρο) 9 | Ροζέ 9kg']],
  ['the size of a bottle and a price without cents', 'ΜΠΥΡΕΣ\nΜΥΘΟΣ 0,5 4€\nΑΛΦΑ 0,33 3€\nFix 0,33/0,50 3€/4€\nΚάιζερ 0,33 3', ['Μπίρες: Μύθος 0,5lt 4 | Άλφα 0,33lt 3 | Fix (0,33lt) 3 | Fix (0,50lt) 4 | Κάιζερ 0,33lt 3']],
  ['from a photo: the letter O for a zero', 'ΟΡΕΚΤΙΚΑ\nΤζατζίκι 4,OO\nΦέτα 5,O0€', ['Ορεκτικά: Τζατζίκι 4 | Φέτα 5']],
  ['from a photo: the prices of a column on one line', 'ΟΡΕΚΤΙΚΑ\nΤζατζίκι\nΦέτα\nΣαγανάκι\n4,00 5,00 6,50', ['Ορεκτικά: Τζατζίκι 4 | Φέτα 5 | Σαγανάκι 6.5']],
  ['from a delivery app: the contents, then «από» and the price', 'Κρέπες\nΚρέπα Nutella\nαπό 4,50 €\nΚρέπα ζαμπόν τυρί\nαπό 5,00 €', ['Κρέπες: Κρέπα Nutella 4.5 | Κρέπα ζαμπόν τυρί 5']],
  ['bold as messages write it, arrows, no space before the price', "*Ορεκτικά*\n- **Τζατζίκι** 4€\nΦέτα5,50€\nΧωριάτικη -> 8€\nΡόκα = 7€\nΕλιές 2'50\nΚαλή όρεξη!", ['Ορεκτικά: Τζατζίκι 4 | Φέτα 5.5 | Χωριάτικη 8 | Ρόκα 7 | Ελιές 2.5']],
  ['a section and its dishes on one line', 'Ορεκτικά: Τζατζίκι 4€, Φέτα 5€\nΨητά: Μπιφτέκι 9€, Παϊδάκια 12€', ['Ορεκτικά: Τζατζίκι 4 | Φέτα 5', 'Ψητά: Μπιφτέκι 9 | Παϊδάκια 12']],
  ['a post with pictures and arrows', '🍽 ΟΡΕΚΤΙΚΑ 🍽\n✅ Τζατζίκι ➡️ 4€\n1️⃣ Φέτα ψητή ➡️ 6,50€\n🥩 ΚΡΕΑΤΙΚΑ\n▪️Παϊδάκια 12€', ['Ορεκτικά: Τζατζίκι 4 | Φέτα ψητή 6.5', 'Κρεατικά: Παϊδάκια 12']],
  ['Latin letters in Greek words, the kilo before its price, contents after a dash', 'ΟΡΕΚΤΙΚA\nΤΥΡOΚΑΥΤΕΡΗ 4,50€\nΜπαρμπούνια κιλό 55€\nClassic Burger - μπιφτέκι, τσένταρ - 9,50€', ['Ορεκτικά: Τυροκαυτερή 4.5 | Μπαρμπούνια 55kg | Classic Burger 9.5 (μπιφτέκι, τσένταρ)']],
  ['two prices without a space, and the letter O for a zero', 'Καφέδες\nΕλληνικός 2,00/2,80\nEspresso 2,00-2,50€\nΧωριάτικη 8,5O€', ['Καφέδες: Ελληνικός 2 (ή 2,80 €) | Espresso 2 (ή 2,50 €) | Χωριάτικη 8.5']],
  ['names of two sections and then all the prices', 'Σαλάτες\nΧωριάτικη\nΝτάκος\nΨητά\nΜπιφτέκι\nΣουβλάκι\n8,50€\n7,00€\n9,00€\n10,00€', ['Σαλάτες: Χωριάτικη 8.5 | Ντάκος 7', 'Ψητά: Μπιφτέκι 9 | Σουβλάκι 10']],
  ['the size of the bottle is not its price', 'Μπύρες\nΆλφα 0,33/0,50 3,00/4,00\nΜύθος 0,33 3,50\nΚρασί λευκό 0,75 18,00\nΨωμί 0,80', ['Μπύρες: Άλφα (0,33lt) 3 | Άλφα (0,50lt) 4 | Μύθος 0,33lt 3.5 | Κρασί λευκό 0,75lt 18 | Ψωμί 0.8']],
  ['the portion and the kilo', 'Παϊδάκια 14€ η μερίδα / 38€ το κιλό\nΣυκώτι 9€ / 20€ το κιλό\nΘΑΛΑΣΣΙΝΑ (κιλό)\nΓαρίδες (μερίδα) 14\nΤσιπούρα 40', ['Κατάλογος: Παϊδάκια (μερίδα) 14 | Παϊδάκια (κιλό) 38 | Συκώτι 9 (ή 20 € το κιλό)', 'Θαλασσινά: Γαρίδες (μερίδα) 14 | Τσιπούρα 40kg']],
  ['how many come, not what each costs', 'Γαρίδες 14€ (6 τεμ.)\nΛουκουμάδες 5€ 8 τεμ\nΚουβέρ 1€ / άτομο', ['Κατάλογος: Γαρίδες 14 (6 τεμ.) | Λουκουμάδες 5 (8 τεμ) | Κουβέρ 1 (το άτομο)']],
  ['a number before the price is not its euros', 'Ασύρτικο Σαντορίνη 2022, 28€\nΚεφτεδάκια 6, 12€', ['Κατάλογος: Ασύρτικο Σαντορίνη 2022 28 | Κεφτεδάκια 6 12']],
  ['a space inside the price', 'Μουσακάς 10, 00€\nΧωριάτικη 8 , 00 €\nΓεμιστά 9. 50', ['Κατάλογος: Μουσακάς 10 | Χωριάτικη 8 | Γεμιστά 9.5']],
  ['name, what is in it, price', 'COCKTAILS\nMojito\nRum, lime, mint, soda\n9,00€\nΣΑΛΑΤΕΣ\nΦάβα\nΜε κρεμμύδι και κάπαρη\n6,00€', ['Cocktails: Mojito 9 (Rum, lime, mint, soda)', 'Σαλάτες: Φάβα 6 (Με κρεμμύδι και κάπαρη)']],
  ['the second size keeps the name', 'Ρακή 100ml 3€ 200ml 6€\nΚρασί λευκό 18€ (ποτήρι 5€)\nΠατάτες μικρές 3 μεγάλες 5\nΠίτσα μικρή 8€ / μεσαία 10€', ['Κατάλογος: Ρακή (100ml) 3 | Ρακή (200ml) 6 | Κρασί λευκό 18 | Κρασί λευκό (ποτήρι) 5 | Πατάτες (μικρές) 3 | Πατάτες (μεγάλες) 5 | Πίτσα (μικρή) 8 | Πίτσα (μεσαία) 10']],
  ['all the names and then all the prices', 'Χωριάτικη\nΜουσακάς\nΠαστίτσιο\n8,00\n10,00\n9,00', ['Κατάλογος: Χωριάτικη 8 | Μουσακάς 10 | Παστίτσιο 9']],
  ['one price for all', 'Ψάρια (κιλό)\nΛαβράκι 50\nΜεζέδες (όλα 5€)\nΕλιές\nΤουρσί\nΣαλάτες\nΧωριάτικη 8', ['Ψάρια: Λαβράκι 50kg', 'Μεζέδες: Ελιές 5 | Τουρσί 5', 'Σαλάτες: Χωριάτικη 8']],
  ['7.- and the address', 'Χωριάτικη 8,00\nΝτάκος 7.-\nΟδός Ερμού 15\nDelivery 2310 12 34 56', ['Κατάλογος: Χωριάτικη 8 | Ντάκος 7']],
  ['Greek and English in columns, columns end with their section', 'Χωριάτικη\tGreek salad\t8,00\nΜουσακάς\tMoussaka\t10,00\nΚΡΑΣΙΑ\tΠοτήρι\tΜπουκάλι\nΑσύρτικο\t4,00\t18,00\nΜΠΕΡΓΚΕΡ\nClassic\t6,00\t9,00', ['Κατάλογος: Χωριάτικη 8 | Μουσακάς 10', 'Κρασιά: Ασύρτικο (ποτήρι) 4 | Ασύρτικο (μπουκάλι) 18', 'Μπέργκερ: Classic 6 (ή 9 €)']],
  ['plain, with sections', 'Ορεκτικά\nΤζατζίκι 4,50\nΣαγανάκι 6€\nΨάρια\nΓαύρος 8,50', ['Ορεκτικά: Τζατζίκι 4.5 | Σαγανάκι 6', 'Ψάρια: Γαύρος 8.5']],
  ['dots, dashes and stars that touch', 'Πατάτες.....4,00\nΤυροκροκέτες-6€\nΣαγανάκι: 7€*\nΦέτα 6,-€\nΦάβα €5', ['Κατάλογος: Πατάτες 4 | Τυροκροκέτες 6 | Σαγανάκι* 7 | Φέτα 6 | Φάβα 5']],
  ['a description on the next line', 'Μαγειρευτά\n\nΜουσακάς 9,50€\nΜε φρέσκο κιμά\nΠαστίτσιο 9€\nμακαρόνια και κρέμα\n\nΤα δικά μας\nΚεφτέδες 8', ['Μαγειρευτά: Μουσακάς 9.5 (Με φρέσκο κιμά) | Παστίτσιο 9 (μακαρόνια και κρέμα)', 'Τα δικά μας: Κεφτέδες 8']],
  ['two sizes in one line', 'Τζατζίκι μικρό 3€ / μεγάλο 5€\nΚρασί λευκό κιλό 10€ μισόκιλο 5€', ['Κατάλογος: Τζατζίκι (μικρό) 3 | Τζατζίκι (μεγάλο) 5 | Κρασί λευκό (κιλό) 10 | Κρασί λευκό (μισόκιλο) 5']],
  ['two columns in one line', 'Μουσακάς 9,50€   Παστίτσιο 9,00€\nΦραπέ 2,50 / 3,00', ['Κατάλογος: Μουσακάς 9.5 | Παστίτσιο 9 | Φραπέ 2.5 (ή 3 €)']],
  ['a price on its own line', 'Μαγειρευτά\nΣτιφάδο\n11€\nΓεμιστά\nμε ρύζι\n8,50', ['Μαγειρευτά: Στιφάδο 11 | Γεμιστά 8.5 (με ρύζι)']],
  ['numbers in front', '1. Τζατζίκι 4\n2) Φάβα 5\n• Χόρτα 4,50', ['Κατάλογος: Τζατζίκι 4 | Φάβα 5 | Χόρτα 4.5']],
  ['by the kilo and by the person', 'Παϊδάκια (ανά κιλό) 32€\nΛαβράκι 45€/κιλό\nΤσιπούρα 40 € (ΚΙΛΟ)\nΚουβέρ 1,00 € / άτομο', ['Κατάλογος: Παϊδάκια 32kg | Λαβράκι 45kg | Τσιπούρα 40kg | Κουβέρ 1 (το άτομο)']],
  ['all in capitals', 'ΟΡΕΚΤΙΚΑ\nΤΖΑΤΖΙΚΙ 4\nΤΥΡΟΚΑΥΤΕΡΗ 5\nΠΙΠΕΡΙΕΣ ΦΛΩΡΙΝΗΣ 6\nΤΗΣ ΩΡΑΣ\nΜΠΡΙΖΟΛΑ ΧΟΙΡΙΝΗ 9', ['Ορεκτικά: Τζατζίκι 4 | Τυροκαυτερή 5 | Πιπεριές Φλωρίνης 6', 'Της ώρας: Μπριζόλα χοιρινή 9']],
  ['numbers that are not prices', 'Πίτσα 4 τυριά 9€\nΜπύρα 500ml 4,50\nΑνοιχτά 12:00 με 00:00', ['Κατάλογος: Πίτσα 4 τυριά 9 | Μπύρα 500ml 4.5 (Ανοιχτά 12:00 με 00:00)']],
  ['an empty line between all lines', 'Σαλάτες\n\nΧωριάτικη 8\n\nΝτάκος 7\n\nΨητά\n\nΜπιφτέκι 9', ['Σαλάτες: Χωριάτικη 8 | Ντάκος 7', 'Ψητά: Μπιφτέκι 9']],
  ['a column for each size', 'Κρασιά\tποτήρι\tμπουκάλι\nΛευκό\t4\t12\nΑσύρτικο\t-\t28\nΚαφέδες\nΦραπέ\t2,50\t3', ['Κρασιά: Λευκό (ποτήρι) 4 | Λευκό (μπουκάλι) 12 | Ασύρτικο μπουκάλι 28', 'Καφέδες: Φραπέ 2.5 (ή 3 €)']],
  ['the price first', 'Καφέδες\n3€ Ελληνικός\n€3.50 Φρέντο\n3,80 - Καπουτσίνο', ['Καφέδες: Ελληνικός 3 | Φρέντο 3.5 | Καπουτσίνο 3.8']],
  ['a note beside a section', 'ΣΑΛΑΤΕΣ\nΧΩΡΙΑΤΙΚΗ 8\nΤΗΣ ΩΡΑΣ (με πατάτες)\nΜΠΙΦΤΕΚΙΑ 10', ['Σαλάτες: Χωριάτικη 8', 'Της ώρας (με πατάτες): Μπιφτέκια 10']],
  ['words for a price', 'Ψάρια\nΓαύρος 8\nΨάρι ημέρας: ρωτήστε μας\nΓια αλλεργίες ρωτήστε μας', ['Ψάρια: Γαύρος 8 | Ψάρι ημέρας null (ρωτήστε μας Για αλλεργίες ρωτήστε μας)']],
  ['short words for sizes', 'Μύδια μεγ. 12 / μικ. 8\nΚρασί ποτήρι 4 μπουκάλι 18', ['Κατάλογος: Μύδια (μεγάλο) 12 | Μύδια (μικρό) 8 | Κρασί (ποτήρι) 4 | Κρασί (μπουκάλι) 18']],
  ['two names for one dish', 'Starters / Ορεκτικά\nTzatziki - Τζατζίκι 4,5\nGreek salad | Χωριάτικη | 8,5', ['Ορεκτικά: Τζατζίκι 4.5 | Χωριάτικη 8.5']],
  ['a section by the kilo', 'Ψάρια (τιμή κιλού)\nΛαβράκι 50\nΤσιπούρα 48\nΣαλάτες\nΧωριάτικη 8', ['Ψάρια: Λαβράκι 50kg | Τσιπούρα 48kg', 'Σαλάτες: Χωριάτικη 8']],
  ['the foot of the menu is left out', 'Ποτά\nΟύζο 3\nWi-Fi: kafe1234\nΤηλ. 2101234567\nΤιμές με ΦΠΑ 24%\nΟ καταναλωτής δεν έχει υποχρέωση να πληρώσει', ['Ποτά: Ούζο 3']],
  ['numbered rows and what is in a dish', 'Ζυμαρικά\n1  Καρμπονάρα (κρέμα, μπέικον)  10,00\n2\tΜακαρόνια\t8,00\nEspresso 2 / διπλό 2,50', ['Ζυμαρικά: Καρμπονάρα 10 (κρέμα, μπέικον) | Μακαρόνια 8 | Espresso 2 | Espresso (διπλό) 2.5']],
  ['the bottle first, and half a kilo is not a kilo', 'Μπίρες\n0,33 Άλφα 3,50\nΧύμα κρασί (μισό κιλό)\nΛευκό 5', ['Μπίρες: Άλφα 0,33lt 3.5', 'Χύμα κρασί (μισό κιλό): Λευκό 5']],
  ['a known dish without its price is neither a section nor a description', 'ΣΑΛΑΤΕΣ\nΧωριάτικη 8\nΝτάκος\nΚαίσαρα 9\nΨΗΤΑ\nΜπιφτέκι 9\nΠαϊδάκια', ['Σαλάτες: Χωριάτικη 8 | Ντάκος null | Καίσαρα 9', 'Ψητά: Μπιφτέκι 9 | Παϊδάκια null']],
  ['a dish that heads its own kinds stays a section, and a side in small letters a description', 'Ορεκτικά\nΤζατζίκι 4\nΓύρος\nΓύρος χοιρινός 9\nΓύρος κοτόπουλο 9\nΤης ώρας\nΜπιφτέκι 8,50\nπατάτες τηγανητές\nΣουτζουκάκια 9,00', ['Ορεκτικά: Τζατζίκι 4', 'Γύρος: Γύρος χοιρινός 9 | Γύρος κοτόπουλο 9', 'Της ώρας: Μπιφτέκι 8.5 (πατάτες τηγανητές) | Σουτζουκάκια 9']],
  ['a heading whose kinds have names of their own, and what a set menu has in it', 'Μερίδες\nΚεμπάπ 9\nΓύρος\nΧοιρινός 9\nΚοτόπουλο 9\nΜενού\nΜενού για δύο 25\nΧωριάτικη\nΤζατζίκι\nΠαϊδάκια', ['Μερίδες: Κεμπάπ 9', 'Γύρος: Χοιρινός 9 | Κοτόπουλο 9', 'Μενού: Μενού για δύο 25 (Χωριάτικη Τζατζίκι Παϊδάκια)']],
  ['a word that heads its own kinds stays a section', 'ΠΟΤΑ\nΟύζο 3\nΒότκα\nAbsolut 8\nStolichnaya 8\nΠίτσα\nΜαργαρίτα 9\nΣουβλάκι\nΣπέσιαλ του Κώστα 4', ['Ποτά: Ούζο 3', 'Βότκα: Absolut 8 | Stolichnaya 8', 'Πίτσα: Μαργαρίτα 9', 'Σουβλάκι: Σπέσιαλ του Κώστα 4']],
  ['a brand beside a Greek word stays', 'Μπύρα - Heineken 4\nΛευκό - Moschofilero 18\nΚόκκινο / Merlot 20\nΤζατζίκι - Tzatziki 4', ['Κατάλογος: Μπύρα - Heineken 4 | Λευκό - Moschofilero 18 | Κόκκινο / Merlot 20 | Τζατζίκι - Tzatziki 4']],
];
for (const [name, text, want] of CASES) test('paste: ' + name, () => assert.deepEqual(flat(text), want));
test('paste: sizes keep their translations', () => { const [a, b] = parse('Τζατζίκι μικρό 3€ μεγάλο 5€')[0].i; assert.match(a.n.en, /^Tzatziki.*\(small\)$/); assert.match(b.n.de, /\(groß\)$/); });
test('paste: quantities and ready words are translated, the owner’s own English stays', () => {
  const g = parse('Νερό 1,5lt 1€\nΓαρίδες (για 2 άτομα) 30€\nΚουβέρ 1€ / άτομο\nΦραπέ 2,50 / 3,5\nΓύρος (150 γρ.) 6€')[0].i;
  assert.deepEqual(g.map(i => [i.n.en, i.d.en]), [['Water 1.5 l', undefined], ['Prawns (for 2)', undefined], ['Cover charge with bread', 'per person'], ['Frappé (iced instant coffee)', 'or €3.50'], ['Gyros 150 g', undefined]]);
  assert.equal(parse('Dips / Τζατζίκι 4\nGreek salad / Χωριάτικη 8\nTzatziki / Τζατζίκι 5')[0].i[1].n.en, 'Greek salad');
});
test('a long line of anything is read quickly', () => { const t = Date.now(); for (const c of ['.', ' ', 'α ', '1 ', '1€ ', '- ', '\t1', 'μεγ. 1 ', 'a / ', '   4']) parse(c.repeat(4000) + '!'); assert.ok(Date.now() - t < 2000, `${Date.now() - t} ms`); });
test('a dish is never taken for another', () => {
  const en = s => find(s)?.en ?? null;
  assert.ok(parse('| 1 € € 1 ( 12,5 | η μερίδα ) 12,5\n€12,5τεμ½/½....€1').every(g => g.i.every(i => i.n.el)));
  assert.equal(en('Σουπιές'), 'Cuttlefish'); assert.equal(globalThis.DISHES.beside('6 τεμ.').en, '6 pieces'); assert.equal(globalThis.DISHES.beside('ή 20 € το κιλό').de, 'oder 20 € pro Kilo');
  for (const s of ['', ' ', 'σπιτικό', 'μας', '-']) assert.equal(en(s), null, `«${s}» is nothing`);
  assert.equal(en('Καλαμάρι'), 'Squid'); assert.equal(en('Καλαμάκι'), 'Souvlaki skewer'); assert.equal(en('Τσίπουρο').startsWith('Tsipouro'), true); assert.equal(en('Τσιπούρα'), 'Sea bream'); assert.equal(en('Σαλάτα με μουσακά'), null);
  for (const d of ['Κοτόπουλο σχάρας', 'Μπριζόλα', 'Μπιφτέκια', 'Λουκάνικο', 'Σνίτσελ', 'Αστακός', 'Γαρίδες', 'Σαρδέλες', 'Μαρίδες', 'Μακαρόνια', 'Μπύρα', 'Κουβέρ', 'Ντολμάδες', 'Σουτζουκάκια σμυρναίικα', 'Φάβα Σαντορίνης', 'Μουσακάς σπιτικός']) assert.ok(en(d), d);
});
test('words after the price stay with their dish', () => {
  const g = parse('ΨΗΤΑ\nΠαϊδάκια 14€ η μερίδα\nΚαλαμάρι 12€ (κατεψυγμένο)\nΓαύρος 8,50 (φρέσκος, 300γρ)\nΜπύρα 4€ μικρή, 6€ μεγάλη\nΦέτα 5€ με λάδι\nΦαγκρί 65€ το κιλό, φρέσκο\nΛαβράκι 60€ το κιλό (κατόπιν παραγγελίας)\nΣφυρίδα 70€ (το κιλό, ψητή)');
  assert.deepEqual(g[0].i.splice(6).map(i => [i.n.el, i.p, i.kg, i.d.el]), [['Φαγκρί', 65, true, 'φρέσκο'], ['Λαβράκι', 60, true, 'κατόπιν παραγγελίας'], ['Σφυρίδα', 70, true, 'ψητή']]);
  assert.equal(g.length, 1); assert.deepEqual(g[0].i.map(i => [i.n.el, i.p, i.d.el]), [['Παϊδάκια', 14, 'η μερίδα'], ['Καλαμάρι', 12, 'κατεψυγμένο'], ['Γαύρος', 8.5, 'φρέσκος, 300γρ'], ['Μπύρα (μικρή)', 4, undefined], ['Μπύρα (μεγάλη)', 6, undefined], ['Φέτα', 5, 'με λάδι']]);
});

test('what is in a dish is translated only when every word of it is known', () => {
  const d = s => parse('Σάντουιτς\nΚλαμπ σάντουιτς 7€\n' + s)[0].i[0].d;
  assert.deepEqual(d('Με ζαμπόν, τυρί και μπέικον'), { el: 'Με ζαμπόν, τυρί και μπέικον', en: 'Ham, cheese and bacon', de: 'Schinken, Käse und Speck', fr: 'Jambon, fromage et bacon' });
  assert.deepEqual(d('με ζαμπόν, τυρί και κάτι ακόμα'), { el: 'με ζαμπόν, τυρί και κάτι ακόμα' });
});
test('a section and a dish of the same name', () => {
  const [g] = parse('Σάντουιτς\nΣάντουιτς 4€'); assert.equal(g.n.en, 'Sandwiches'); assert.equal(g.i[0].n.en, 'Sandwich');
});
test('marks beside a name do not hide its translation, and the asterisk is explained to every guest', () => {
  const g = parse('Μεζέδες\nΦάβα (vegan) 6€\nΧωριάτικη (1,7) 8€\nΚαλαμαράκια κτψ 9€\nΓαύρος* 8€\n*κατεψυγμένο'); assert.deepEqual(g[0].i.map(i => i.n.en.match(/\([^()]*\)$/)?.[0]), ['(vegan)', '(1,7)', '(frozen)', undefined]);
  assert.match(g.note.en, /asterisk/); assert.equal(g[0].i[3].d.el, undefined); assert.equal(parse('Φάβα 6€').note, undefined); assert.ok(g[0].i.every(i => !i.al.length));
});
test('margherita is a pizza among the pizzas only', () => {
  const [a, b] = parse('Πίτσες\nΜαργαρίτα 8€\nΣπέσιαλ 9€\n\nΚοκτέιλ\nΜαργαρίτα 9€\nΜοχίτο 9€'); assert.equal(a.i[0].n.en, 'Pizza Margherita'); assert.equal(a.i[0].n.el, 'Μαργαρίτα'); assert.equal(b.i[0].n.en, undefined);
});

test('a price missing from a column leaves all of them open, not moved to the next dish', () => {
  const [g, h] = parse('ΟΡΕΚΤΙΚΑ\nΤζατζίκι\nΦέτα\nΣαγανάκι\n4,00\n5,00\nΨΗΤΑ\nΜπιφτέκι 9,00'); assert.equal(g.n.el, 'Ορεκτικά'); assert.deepEqual(g.i.map(i => [i.n.el, i.p]), [['Τζατζίκι', null], ['Φέτα', null], ['Σαγανάκι', null]]); assert.equal(h.i[0].p, 9);
});

test('a known dish with known things in it is translated', () => {
  const of = x => (({ en, de, fr }) => [en, de, fr])(DISHES.look(x) || {});
  assert.deepEqual(of('Ομελέτα με σπανάκι και φέτα'), ['Omelette with spinach and feta', 'Omelett (Spinat und Feta)', 'Omelette (épinards et feta)']);
  assert.deepEqual(of('Έξτρα αυγό'), ['Extra egg', 'Extra Ei', 'Supplément œuf']);
  assert.deepEqual(of('Ποικιλία 1 ατόμου'), ['Mixed platter (for 1)', 'Gemischte Platte (für 1 Person)', 'Assortiment (pour 1)']);
  assert.equal(of('Λουκουμάδες με μέλι και κανέλα')[0], 'Loukoumades with honey and cinnamon');
  assert.deepEqual(of('Μπιφτέκι με πατάτες').slice(0, 2), ['Bifteki (grilled minced meat patty) with potatoes', 'Bifteki (gegrilltes Hacksteak), Kartoffeln']);
  assert.equal(of('Γεμιστά με ρύζι')[0], undefined);
  for (const [x, en] of [['Αρνί (½ κιλό)', 'Lamb (½ kg)'], ['Αρνί (1/4 κιλό)', 'Lamb (¼ kg)'], ['Αρνί (1 κιλό)', 'Lamb (1 kg)'], ['Κρασί (½ λίτρο)', 'Wine (½ l)'], ['Χοιρινό 1 τεμ', 'Pork (1 piece)'], ['Σουβλάκι χοιρινό τεμ', 'Pork souvlaki (per piece)']]) assert.equal(of(x)[0], en, 'half a portion is never sold as a whole one');
  assert.equal(of('Χωριάτικο')[0], 'Country bread', 'the bread, not the salad');
  assert.equal(of('Χωριάτικη')[0].slice(0, 11), 'Greek salad');
  assert.deepEqual(of('Ομελέτα με κάτι άγνωστο'), [undefined, undefined, undefined]);
});
test('a dish that was read as something else is told to the owner, and a good menu brings no such note', () => {
  const m = s => globalThis.DISHES.missed(s, parse(s));
  assert.deepEqual(m('Μουσακάς 9,00\nΠαστίτσιο\nΣουτζουκάκια\nΤζατζίκι 4,50'), ['Παστίτσιο', 'Σουτζουκάκια']);
  assert.deepEqual(m('Καρμπονάρα 8\nΓαριδομακαρονάδα\nΨΑΡΙΑ\nΤσιπούρα 9'), ['Γαριδομακαρονάδα']); assert.deepEqual(m('Γλυκά\nΚουλουράκια 8\nΚέικ σοκολάτας\nΠαγωτό'), ['Κέικ σοκολάτας', 'Παγωτό']); assert.deepEqual(m('ΤΑΒΕΡΝΑ Ο ΓΙΩΡΓΟΣ\nΤηλ. 22860 12345\nΟρεκτικά\nΤζατζίκι 4\nΚαλή σας όρεξη!'), []);
  for (const [name, raw] of CASES) if (!/set menu has in it/.test(name)) assert.deepEqual(m(raw), [], name);
});

test('prices and codes: what cannot be told apart is pointed out, never decided in silence', () => {
  const read = raw => { const g = DISHES.parse('Κατάλογος\n' + raw), o = DISHES.odd(g); return g.flatMap(c => c.i).map(x => `${x.n.el} ${x.p}${x.kg ? '/kg' : ''}${x.d.el ? ', ' + x.d.el : ''}${o.includes(x) ? ' ?' : ''}`); };
  for (const [raw, want] of [
    ['Πίτα 0,50 € 1', ['Πίτα 0.5, ή 1 €']], ['Χυμός 0,33 €28', ['Χυμός 0,33lt 28']], ['Τσιπούρα 4⁵⁰', ['Τσιπούρα 4.5']],
    ['Κρασί 5€ 14', ['Κρασί 5, ή 14 €']], ['Μουσακάς 14€ 7', ['Μουσακάς 14']],
    ['Μαργαρίτα 7 9 12\nΚρέπα 5 1 3', ['Μαργαρίτα 7 9 12 ?', 'Κρέπα 5']], ['Φάβα 9 1 3\nΣαγανάκι 8 1 7\nΜουσακάς 11 1 3 7\nΤζατζίκι 4 7 9', ['Φάβα 9', 'Σαγανάκι 8', 'Μουσακάς 11', 'Τζατζίκι 4']],
    ['Μαργαρίτα 9 12 16', ['Μαργαρίτα 9, ή 12 € ή 16 €']], ['Μπύρα 330 4 5', ['Μπύρα 330 4 5 ?']],
    ['Εσπρέσο 2 - 3 - 7', ['Εσπρέσο 2 - 3 7 ?']], ['Μαργαρίτα 8 - 11 - 15', ['Μαργαρίτα 8, ή 11 € ή 15 €']],
    ['Παϊδάκια 1½ κιλό 45', ['Παϊδάκια 1,5kg 45']], ['Burger 4 E 8', ['Burger 4 E 8 ?']], ['Ρόκα 4 Ε (1,7)', ['Ρόκα 4']],
  ]) assert.deepEqual(read(raw), want, raw);
  assert.match(DISHES.look('Κρασί (½ κιλό)').en, /½/); assert.match(DISHES.look('Αρνί ½').en, /½/);
});

test('a menu in capitals, or typed without accents, is read like the same menu with them', () => {
  const read = r => parse(r).flatMap(c => c.i.map(x => [c.n.en, x.n.en, x.p, x.kg].join()));
  for (const r of ['Κατάλογος\nΧωριάτικη μικρή 5 μεγάλη 8', 'Κατάλογος\nΑρνί τέταρτο κιλό 8€\nΠαϊδάκια 30€ το κιλό', 'Κατάλογος\nΚρασί ποτήρι 4€ καράφα 9€ μπουκάλι 18€\nΚρασί μισό λίτρο 5€ 1 λίτρο 9€', 'Κατάλογος\nΛουκουμάδες 6 τεμάχια 4€ 12 τεμάχια 7€\nΠαγωτό 1 μπάλα 2€ 2 μπάλες 3,50€', 'Κατάλογος\nΤσιπούρα για 2 άτομα 30€\nΚαλαμαράκια κατεψυγμένα 9€', 'Ψάρια\nΤσιπούρα 14\nΚρέατα\nΜπριζόλα χοιρινή 9']) {
    const want = read(r), bare = DOC.plain(r).normalize('NFC'); assert.ok(want.every(x => x.split(',')[1]), r); assert.deepEqual(read(bare), want, bare); assert.deepEqual(read(bare.toUpperCase()), want, bare.toUpperCase());
  }
});

test('what stands at the foot of a menu is no dish, in capitals either', () => {
  for (const x of ['Οι τιμές συμπεριλαμβάνουν ΦΠΑ', 'Τηλ. 22850 12345', 'Αγορανομικός υπεύθυνος: Ιωάννης Π.', 'Καλή όρεξη', 'Το κατάστημα διαθέτει δελτία παραπόνων', 'Ευχαριστούμε', 'Διεύθυνση: Παραλία 3'])
    for (const t of [x, x.toUpperCase(), DOC.plain(x).normalize('NFC').toUpperCase(), DOC.plain(x)]) { const raw = `Ορεκτικά\nΦάβα 5\n${t}`, g = parse(raw); assert.deepEqual([g.flatMap(c => c.i).length, g[0].i[0].d.el, DISHES.missed(raw, g)], [1, undefined, []], t); }
});
test('two sizes or two kinds of one dish, in every way people write them', () => {
  const read = t => { const raw = `Ορεκτικά\n${t}\nΤζατζίκι 4€`, g = parse(raw); assert.deepEqual([DISHES.odd(g).length, DISHES.missed(raw, g)], [0, []], t); return g.flatMap(c => c.i).slice(0, -1).map(d => `${d.n.el} ${d.p}`); };
  for (const [t, ...out] of [
    ['Χωριάτικη (μικρή) 5€ (μεγάλη) 8€', 'Χωριάτικη (μικρή) 5', 'Χωριάτικη (μεγάλη) 8'], ['ΧΩΡΙΑΤΙΚΗ (ΜΙΚΡΗ) 5 (ΜΕΓΑΛΗ) 8', 'Χωριάτικη (μικρή) 5', 'Χωριάτικη (μεγάλη) 8'],
    ['Ούζο (μικρό) 4€ / (μεγάλο) 7€', 'Ούζο (μικρό) 4', 'Ούζο (μεγάλο) 7'], ['Μύδια (αχνιστά) 8€ (σαγανάκι) 9€', 'Μύδια (αχνιστά) 8', 'Μύδια (σαγανάκι) 9'],
    ['Κρασί (1/4) 3€ (1/2) 5€ (1lt) 9€', 'Κρασί (1/4) 3', 'Κρασί (1/2) 5', 'Κρασί (1lt) 9'], ['Κρασί χύμα 3€/5€/9€ (¼, ½, 1lt)', 'Κρασί χύμα (¼) 3', 'Κρασί χύμα (½) 5', 'Κρασί χύμα (1lt) 9'],
    ['Κρασί χύμα τέταρτο 3 μισό 5 κιλό 9', 'Κρασί χύμα (τέταρτο) 3', 'Κρασί χύμα (μισό) 5', 'Κρασί χύμα (κιλό) 9'], ['Ποικιλία (2 άτομα) 30 (4 άτομα) 55 (1,3)', 'Ποικιλία (2 άτομα) 30', 'Ποικιλία (4 άτομα) 55'],
    ['Παϊδάκια 1 κιλό 30 1½ κιλό 45', 'Παϊδάκια (1 κιλό) 30', 'Παϊδάκια (1,5kg) 45'], ['Παϊδάκια ¾ κιλό 21€ 1 κιλό 28€', 'Παϊδάκια (3/4 κιλό) 21', 'Παϊδάκια (1 κιλό) 28'],
    ['Κρασί 0,75 λίτρο 18€', 'Κρασί 0,75lt 18'], ['Κεφτεδάκια 100 τεμ 60€', 'Κεφτεδάκια 100 τεμ 60'], ['Σαλάτα 6 E 1,3', 'Σαλάτα 6'], ['ΓΑΡΙΔΕΣ 23 ΧΩΡΙΣ ΓΛΟΥΤΕΝΗ', 'Γαρίδες 23'], ['Φάβα 9 € 9', 'Φάβα 9'],
  ]) assert.deepEqual(read(t), out, t);
  assert.equal(parse('Ορεκτικά\nΠαϊδάκια 34,00 κιλό')[0].i[0].p, 34);
  assert.equal(DISHES.odd(parse('Ορεκτικά\nΜουσακάς 9 Ε 12')).length, 1);
});
test('sizes said once in the heading, a plus before the price, names made of what is in them', () => {
  const read = raw => { const g = parse(raw); assert.deepEqual([DISHES.odd(g).length, DISHES.missed(raw, g)], [0, []], raw); return g.map(c => [c.n.el, ...c.i.map(d => `${d.n.el} ${d.p}${d.d.el ? `, ${d.d.el}` : ''}`)]); };
  for (const [raw, ...want] of [
    ['Πίτσες (μικρή / μεγάλη)\nΜαργαρίτα 8 / 11\n(ντομάτα, τυρί)\n4 τυριά 10/14 (1,7)\nΣαλάτες\nΧωριάτικη 7', ['Πίτσες', 'Μαργαρίτα (μικρή) 8', 'Μαργαρίτα (μεγάλη) 11, ντομάτα, τυρί', '4 τυριά (μικρή) 10', '4 τυριά (μεγάλη) 14'], ['Σαλάτες', 'Χωριάτικη 7']],
    ['ΠΙΤΣΕΣ ΜΙΚΡΗ ΜΕΣΑΙΑ ΜΕΓΑΛΗ\nΣΠΕΣΙΑΛ 7 9 12', ['Πίτσες', 'Σπέσιαλ (μικρή) 7', 'Σπέσιαλ (μεσαία) 9', 'Σπέσιαλ (μεγάλη) 12']],
    ['Κρασιά (ποτήρι - μπουκάλι)\nΜοσχοφίλερο 5€ - 22€', ['Κρασιά', 'Μοσχοφίλερο (ποτήρι) 5', 'Μοσχοφίλερο (μπουκάλι) 22']],
    ['Σαλάτες\nΧωριάτικη\n5 / 8\nΝτάκος 6', ['Σαλάτες', 'Χωριάτικη 5, ή 8 €', 'Ντάκος 6']], ['Έξτρα\nΤυρί +1€\nΜπέικον + 0,80', ['Έξτρα', 'Τυρί 1', 'Μπέικον 0.8']],
  ]) assert.deepEqual(read(raw), want, raw);
  assert.equal(parse('Πίτσες (μικρή / μεγάλη)\nΜαργαρίτα 8 / 11')[0].i[1].n.en, 'Pizza Margherita (large)');
  assert.equal(DISHES.look('Ζαμπόν τυρί μανιτάρια').en, 'Ham, cheese, mushrooms');
  for (const x of ['Φέτα καρπούζι', 'Ζαμπόν τυρί αγνωστολέξη']) assert.equal(DISHES.look(x), undefined, x);
});
test('no long odd line keeps the page waiting', () => {
  const start = performance.now();
  for (const u of ['(½)2 ', 'μισό κιλό ', '5 / ','5€ / ', '(μικρή) 5 ', 'μικρή / ', 'μισό 5 κιλό ', '0,75 λίτρο ', '8 11 ', '(1,3) ', 'ζαμπόν τυρί ']) for (const n of [30, 45]) for (const end of ['x', '5€']) parse(`Πίτσες (μικρή / μεγάλη)\nΠίτσες ${u.repeat(n)}${end}\nΦάβα 5`);
  assert.ok(performance.now() - start < 5000);
});
test('numbered menus keep the asterisk of frozen dishes, and €3/€5 is two prices', () => {
  const names = t => parse(t).flatMap(c => c.i).map(d => `${d.n.el} ${d.p}${d.d.el ? ` ${d.d.el}` : ''}`);
  assert.deepEqual(names('1.Ψωμί 1€\n2.Γαρίδες 12€ *\n3.Φέτα 4€\n*Κατεψυγμένο'), ['Ψωμί 1', 'Γαρίδες* 12', 'Φέτα 4']);
  assert.deepEqual(names('1.Ψωμί 1€\n3.Γαρίδες 12€ (*)\n(*) κατεψυγμένο'), ['Ψωμί 1', 'Γαρίδες* 12']);
  assert.deepEqual(names('1) Τυρί 6€\n2) Ψωμί 1€\n3) Λουκάνικο χωριάτικο 7€ *\n4) Σαλάτα 9€\n*κατεψυγμένο'), ['Τυρί 6', 'Ψωμί 1', 'Λουκάνικο χωριάτικο* 7', 'Σαλάτα 9']);
  assert.deepEqual(names('Ορεκτικά\nΠατάτες (μικρή/μεγάλη) €3/€5\nΦάβα €5/€7\nΝτάκος €6'), ['Πατάτες (μικρή) 3', 'Πατάτες (μεγάλη) 5', 'Φάβα 5 ή 7 €', 'Ντάκος 6']);
});
test('kinds and sizes with a price each: kilo, grams, pieces and codes stay what they are', () => {
  const read = t => { const raw = `Ορεκτικά\n${t}\nΤζατζίκι 4€`, g = parse(raw); return g.flatMap(c => c.i).slice(0, -1).map(d => `${d.n.el} ${d.p}${d.kg ? '/kg' : ''}`); };
  for (const [t, ...out] of [
    ['Ψάρι (φρέσκο) 60€ (κατεψυγμένο) 40€ το κιλό', 'Ψάρι (φρέσκο) 60', 'Ψάρι (κατεψυγμένο) 40/kg'], ['Παϊδάκια (μερίδα) 12€ (κιλό) 34€', 'Παϊδάκια (μερίδα) 12', 'Παϊδάκια (κιλό) 34'],
    ['Λουκουμάδες 1.000 τεμ 300€', 'Λουκουμάδες 1.000 τεμ 300'], ['Κοτόπουλο μισό 6 ολόκληρο 11', 'Κοτόπουλο (μισό) 6', 'Κοτόπουλο (ολόκληρο) 11'], ['Πίτσα ατομική 7 οικογενειακή 14', 'Πίτσα (ατομική) 7', 'Πίτσα (οικογενειακή) 14'],
    ['Τσιπούρα 300γρ 14 500γρ 20', 'Τσιπούρα (300γρ) 14', 'Τσιπούρα (500γρ) 20'], ['Burger 180g 9 200g 11', 'Burger (180g) 9', 'Burger (200g) 11'], ['Σουβλάκι τεμ 2 μερίδα 8', 'Σουβλάκι (τεμ) 2', 'Σουβλάκι (μερίδα) 8'],
    ['Κρασί ¾ 7 ½ 5', 'Κρασί (3/4) 7', 'Κρασί (½) 5'], ['Μπριζόλα 28 κιλό (4)', 'Μπριζόλα 28/kg'], ['Μπριζόλα 28,50 κιλό 4', 'Μπριζόλα 28.5/kg'], ['Μπριζόλα 28€ κιλό (4)', 'Μπριζόλα 28/kg'], ['Κρασί 1 κιλό 8', 'Κρασί 8/kg'],
  ]) assert.deepEqual(read(t), out, t);
  assert.equal(read('Κωδικοί: (γλουτένη) 1 (αυγά) 2 (γάλα) 7').length < 2, true);
  assert.match(parse('Παϊδάκια 1 κιλό 30€ 1½ κιλό 45€')[0].i[1].n.en, /1\.5kg/);
});
test('one line that cannot be read does not take the menu with it, and is shown to the owner', () => {
  const match = String.prototype.match, raw = 'Ορεκτικά\nΦάβα 5\nΚρακατούκα 7\nΤζατζίκι 4';
  try { String.prototype.match = function (re) { if (/κρακατ/i.test(this)) throw new TypeError('planted'); return match.call(this, re); };
    const g = parse(raw); assert.deepEqual(g.flatMap(c => c.i).map(d => `${d.n.el} ${d.p}`), ['Φάβα 5', 'Τζατζίκι 4']); assert.deepEqual(DISHES.missed(raw, g), ['Κρακατούκα 7']); assert.equal(DISHES.look('Κρακατούκα'), undefined);
  } finally { String.prototype.match = match; }
});
test('headings with sizes stop at the next section, and only rising prices are sizes', () => {
  const read = raw => parse(raw).map(c => [c.n.el, ...c.i.map(d => `${d.n.el} ${d.p}${d.kg ? '/kg' : ''}`)]);
  for (const [raw, ...want] of [
    ['Πίτσες (μικρή / μεγάλη)\nΜαργαρίτα 8 / 11\nΚαφέδες, ροφήματα\nΕσπρέσο 2 / 3', ['Πίτσες', 'Μαργαρίτα (μικρή) 8', 'Μαργαρίτα (μεγάλη) 11'], ['Καφέδες, ροφήματα', 'Εσπρέσο 2']],
    ['Κρασιά (ποτήρι / μπουκάλι)\nΑσύρτικο 5 / 22\nΡετσίνα 500 5', ['Κρασιά', 'Ασύρτικο (ποτήρι) 5', 'Ασύρτικο (μπουκάλι) 22', 'Ρετσίνα 500 5']],
    ['πίτσες (μικρή / μεγάλη)\nμαργαρίτα 8 / 11\nσαλάτες\nρόκα 5 / 9', ['πίτσες', 'μαργαρίτα (μικρή) 8', 'μαργαρίτα (μεγάλη) 11'], ['σαλάτες', 'ρόκα 5']],
    ['Ταβέρνα Ο Νίκος\n5/12\nΦάβα 5', ['5/12', 'Φάβα 5']], ['Ορεκτικά\nΤσίπουρο 0,05 λίτρα 2\nΜπύρα 0,45 λίτρα 5\nΚαρπούζι 0,80 κιλό 1', ['Ορεκτικά', 'Τσίπουρο 0,05lt 2', 'Μπύρα 0,45lt 5', 'Καρπούζι 0.8/kg']],
    ['Ορεκτικά\nΑστακός (με μακαρόνια) 25€ (ψητός) 90€ το κιλό\nΚρασί (½, 1lt) 5/9 (12)', ['Ορεκτικά', 'Αστακός (με μακαρόνια) 25', 'Αστακός (ψητός) 90/kg', 'Κρασί (½) 5', 'Κρασί (1lt) 9']],
  ]) assert.deepEqual(read(raw), want, raw);
  assert.equal(DISHES.odd(parse('Ορεκτικά\nΨωμί (φέτα) 1€ (καρβέλι) 4€ το κιλό')).length, 1);
  assert.equal(DISHES.odd(parse('Κρασί (μισό κιλό)\nΛευκό 5 / 5,50')).length, 1);
  for (const x of ['Προζυμένιο ψωμί φέτα', 'Ζαμπόν γαλοπούλα', 'Κολοκύθι πίτα', 'Τυρί κρέμα', 'Βούτυρο φιστίκι']) assert.equal(DISHES.look(x), undefined, x);
});
test('narrow rules: bottles and kilos, half kilos, prices under a name, what a pizza has on it', () => {
  const read = raw => parse(raw).flatMap(c => c.i).map(d => `${d.n.el} ${d.p}${d.kg ? '/kg' : ''}`);
  for (const [raw, ...want] of [
    ['Κρασί μπουκάλι 12 κιλό 8', 'Κρασί (μπουκάλι) 12', 'Κρασί (κιλό) 8'], ['Πατάτες 0,5 κιλό 1 1 κιλό 2', 'Πατάτες (0,5kg) 1', 'Πατάτες (1 κιλό) 2'], ['Ντομάτες 0,50 κιλό 1', 'Ντομάτες 0,50kg 1'],
    ['Φάβα 5\nΚατσικάκι λαδορίγανη\n14/18\nΧόρτα 4', 'Φάβα 5', 'Κατσικάκι λαδορίγανη 14', 'Χόρτα 4'], ['Ταβέρνα Ο Νίκος\n12.00/24.00\nΦάβα 5', 'Φάβα 5'], ['Ταβέρνα Ο Νίκος\n12/24\nΦάβα 5', 'Φάβα 5'],
    ['Τσιπούρα μεγάλη 45€ κιλό (4)', 'Τσιπούρα μεγάλη 45/kg'], ['Κυρίως πιάτα\nΚατσικάκι λαδορίγανη\n12.50/15.50\nΧόρτα 4', 'Κατσικάκι λαδορίγανη 12.5', 'Χόρτα 4'], ['1.Coca Cola 3', 'Coca Cola 3'], ['7.UP 2', '7.up 2'],
    ...['Σαντορίνη\n12/24', 'Κουζίνα\n13/23', 'Καλοκαίρι\n24/25'].map(d => [`Ταβέρνα Ο Νίκος\n${d}\nΦάβα 5`, 'Φάβα 5']),
    ...['σαλάτες', 'ζεστά ροφήματα', 'Καφές, τσάι'].map(d => [`Πίτσες (μικρή / μεγάλη)\nΜαργαρίτα 8 / 11\n${d}\nΣπέσιαλ 9 / 13`, 'Μαργαρίτα (μικρή) 8', 'Μαργαρίτα (μεγάλη) 11', 'Σπέσιαλ 9']),
    ...['με μοτσαρέλα και βασιλικό', 'πλούσιο τυρί', 'τέσσερα τυριά', 'ψητά λαχανικά', 'τυριά και αλλαντικά', 'Σάλτσα σπιτική, μοτσαρέλα', 'Με μοτσαρέλα'].map(d => [`Πίτσες (μικρή / μεγάλη)\nΜαργαρίτα 8 / 11\n${d}\nΣπέσιαλ 9 / 13`, 'Μαργαρίτα (μικρή) 8', 'Μαργαρίτα (μεγάλη) 11', 'Σπέσιαλ (μικρή) 9', 'Σπέσιαλ (μεγάλη) 13']),
  ]) assert.deepEqual(read(raw), want, raw);
  assert.deepEqual(parse('ΓΙΑ ΤΗΝ ΠΑΡΕΑ\nΠοικιλία 12\nΚΑΛΑΜΑΚΙΑ\nΧοιρινό 2\nΖΕΣΤΟΙ ΚΑΦΕΔΕΣ\nΕλληνικός 2').map(c => c.n.el), ['Για την παρέα', 'Καλαμάκια', 'Ζεστοί καφέδες']);
  // what the asterisk means is a note of the menu, never what the last dish is made of
  for (const l of ['* κατεψυγμένο / frozen', '* κατεψυγμένα πιάτα', 'Τα προϊόντα με αστερίσκο (*) είναι κατεψυγμένα']) { const m = parse(`Ορεκτικά\nΓαρίδες* 14€\nΦάβα 5€\n${l}`); assert.deepEqual([m[0].i.map(d => d.d.el || ''), /αστερίσκο/.test(m.note?.el)], [['', ''], true], l); }
  assert.deepEqual(read('Κρασιά (ποτήρι / μπουκάλι)\nΛευκά\nΑσύρτικο 5 / 22\nΚόκκινα\nΑγιωργίτικο 5 / 20'), ['Ασύρτικο (ποτήρι) 5', 'Ασύρτικο (μπουκάλι) 22', 'Αγιωργίτικο (ποτήρι) 5', 'Αγιωργίτικο (μπουκάλι) 20']);
  const raw = 'Ορεκτικά\n*Γαρίδες 14€\nΦάβα 5€\n*κατεψυγμένο', g = parse(raw); assert.deepEqual([g.note, DISHES.missed(raw, g)], [undefined, ['*κατεψυγμένο']]);
});
