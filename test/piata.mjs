// Writes the dishes of js/dishes.js into /piata/, so that search engines read them without running anything. Run it after changing the list: node test/piata.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import '../js/doc.js';
import '../js/dishes.js';

const file = new URL('../piata/index.html', import.meta.url), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const table = () => globalThis.DISHES.groups.map(g => `<section><h2 class="s">${esc(g.el)}</h2><div class="wide"><table class="tbl dt"><thead><tr><th scope="col">Ελληνικά</th><th scope="col">Αγγλικά</th><th scope="col">Γερμανικά</th><th scope="col">Γαλλικά</th></tr></thead><tbody>\n${g.i.map(d => `<tr><th scope="row">${esc(d.el)}</th><td lang="en">${esc(d.en)}</td><td lang="de">${esc(d.de)}</td><td lang="fr">${esc(d.fr)}</td></tr>`).join('\n')}\n</tbody></table></div></section>`).join('\n');
export const parts = () => readFileSync(file, 'utf8').split(/(?<=<div id="dishes">)[\s\S]*?(?=<!--τέλος-->)/);
if (process.argv[1]?.endsWith('piata.mjs')) { const [a, b] = parts(); writeFileSync(file, `${a}\n${table()}\n${b}`); }
