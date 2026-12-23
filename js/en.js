// The English page: a price, or the button at the end, opens a message that is already written.
{
const write = pack => SITE.order({ title: 'Tell me about your place', lead: 'Fill in what you like and send it. You get a free sample before you decide.', kind: 'Website', text: `Hello,\n\n${pack ? `I am interested in: ${pack}.` : 'I would like a free sample for my place.'}\n\nName of the place: \nWhere it is: \nLink or photographs: \n\nMy name: ` });
document.querySelectorAll('[data-pack]').forEach(a => { a.onclick = e => { e.preventDefault(); write(a.dataset.pack); }; });
}
