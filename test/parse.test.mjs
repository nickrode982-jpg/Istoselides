// The pasted menu, in the ways people really write one: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/doc.js';
import '../js/dishes.js';
const { parse, find } = globalThis.DISHES;
// «Κατηγορία: Πιάτο 4.5 | Πιάτο 6kg (περιγραφή)»
const flat = s => parse(s).map(g => `${g.n.el}: ${g.i.map(i => `${i.n.el} ${i.p}${i.kg ? 'kg' : ''}${i.d.el ? ` (${i.d.el})` : ''}`).join(' | ')}`);

const CASES = [
  ['plain, with sections', 'Ορεκτικά\nΤζατζίκι 4,50\nΣαγανάκι 6€\nΨάρια\nΓαύρος 8,50', ['Ορεκτικά: Τζατζίκι 4.5 | Σαγανάκι 6', 'Ψάρια: Γαύρος 8.5']],
  ['dots, dashes and stars that touch', 'Πατάτες.....4,00\nΤυροκροκέτες-6€\nΣαγανάκι: 7€*\nΦέτα 6,-€\nΦάβα €5', ['Κατάλογος: Πατάτες 4 | Τυροκροκέτες 6 | Σαγανάκι 7 | Φέτα 6 | Φάβα 5']],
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
  for (const s of ['', ' ', 'σπιτικό', 'μας', '-']) assert.equal(en(s), null, `«${s}» is nothing`);
  assert.equal(en('Καλαμάρι'), 'Grilled squid'); assert.equal(en('Καλαμάκι'), 'Souvlaki skewer'); assert.equal(en('Τσίπουρο').startsWith('Tsipouro'), true); assert.equal(en('Τσιπούρα'), 'Sea bream'); assert.equal(en('Σαλάτα με μουσακά'), null);
  for (const d of ['Κοτόπουλο σχάρας', 'Μπριζόλα', 'Μπιφτέκια', 'Λουκάνικο', 'Σνίτσελ', 'Αστακός', 'Γαρίδες', 'Σαρδέλες', 'Μαρίδες', 'Μακαρόνια', 'Μπύρα', 'Κουβέρ', 'Ντολμάδες', 'Σουτζουκάκια σμυρναίικα', 'Φάβα Σαντορίνης', 'Μουσακάς σπιτικός']) assert.ok(en(d), d);
});
test('words after the price stay with their dish', () => {
  const g = parse('ΨΗΤΑ\nΠαϊδάκια 14€ η μερίδα\nΚαλαμάρι 12€ (κατεψυγμένο)\nΓαύρος 8,50 (φρέσκος, 300γρ)\nΜπύρα 4€ μικρή, 6€ μεγάλη\nΦέτα 5€ με λάδι\nΦαγκρί 65€ το κιλό, φρέσκο\nΛαβράκι 60€ το κιλό (κατόπιν παραγγελίας)\nΣφυρίδα 70€ (το κιλό, ψητή)');
  assert.deepEqual(g[0].i.splice(5).map(i => [i.n.el, i.p, i.kg, i.d.el]), [['Φαγκρί', 65, true, 'φρέσκο'], ['Λαβράκι', 60, true, 'κατόπιν παραγγελίας'], ['Σφυρίδα', 70, true, 'ψητή']]);
  assert.equal(g.length, 1); assert.deepEqual(g[0].i.map(i => [i.n.el, i.p, i.d.el]), [['Παϊδάκια', 14, 'η μερίδα'], ['Καλαμάρι', 12, 'κατεψυγμένο'], ['Γαύρος', 8.5, 'φρέσκος, 300γρ'], ['Μπύρα 4€ μικρή, 6€ μεγάλη', null, undefined], ['Φέτα', 5, 'με λάδι']]);
});
