/* menu and basket, shared by every page. l: what is in the cup from the top down: name, colour, how much of it (28 = the full column) */
const DRINKS=[
 {id:'kapoutsino',n:'Καπουτσίνο',p:3,t:'Με πολύ αφρό και ένα δεντράκι από πάνω.',l:[['Αφρόγαλα','foam',7],['Ζεστό γάλα','milk',5],['Εσπρέσο','esp',6]]},
 {id:'freddo',n:'Φρέντο εσπρέσο',p:2.8,t:'Διπλός εσπρέσο, χτυπημένος με πάγο.',l:[['Αφρός','crema',5],['Διπλός εσπρέσο','esp',10],['Πάγος','ice',8]]},
 {id:'late',n:'Λάτε',p:3.2,t:'Το πιο μαλακό. Πολύ γάλα, ένας εσπρέσο.',l:[['Αφρός','foam',3],['Ζεστό γάλα','milk',16],['Εσπρέσο','esp',6]]},
 {id:'freddok',n:'Φρέντο καπουτσίνο',p:3.2,t:'Ο φρέντο εσπρέσο με κρύο αφρόγαλα.',l:[['Κρύο αφρόγαλα','foam',9],['Διπλός εσπρέσο','esp',10],['Πάγος','ice',8]]},
 {id:'filtrou',n:'Καφές φίλτρου',p:2.8,t:'Περασμένος στο χέρι, σε χάρτινο φίλτρο. Θέλει τέσσερα λεπτά.',l:[['Καφές φίλτρου','cof',20]]},
 {id:'espresso',n:'Εσπρέσο',p:2,t:'Μονός ή διπλός, στην ίδια τιμή.',l:[['Κρέμα','crema',2.5],['Εσπρέσο','esp',6]]},
 {id:'makiato',n:'Εσπρέσο μακιάτο',p:2.3,t:'Εσπρέσο με μια κουταλιά αφρόγαλα.',l:[['Αφρόγαλα','foam',3.5],['Εσπρέσο','esp',6]]},
 {id:'ellinikos',n:'Ελληνικός',p:2,t:'Στη χόβολη, με το καϊμάκι του. Πείτε μας πόση ζάχαρη.',l:[['Καϊμάκι','crema',3],['Καφές','dark',8]]},
 {id:'sokolata',n:'Κρύα σοκολάτα',p:3.5,t:'Λιωμένη σοκολάτα, κρύο γάλα, πάγος.',l:[['Κρύο αφρόγαλα','foam',6],['Σοκολάτα με γάλα','choc',14],['Πάγος','ice',7]]}];
const FOOD=[
 {id:'krouasan',n:'Κρουασάν βουτύρου',p:2.5,h:7,t:'Βγαίνει στις 7 και στις 10.'},
 {id:'krouasans',n:'Κρουασάν με σοκολάτα',p:2.9,h:7,t:'Με δύο μπαστουνάκια μαύρη σοκολάτα.'},
 {id:'koulouri',n:'Κουλούρι με σουσάμι',p:1,h:7,t:'Σκέτο, ή με τυρί κρέμα και 80 λεπτά ακόμα.'},
 {id:'tyropita',n:'Τυρόπιτα στριφτή',p:2.6,h:9,t:'Χωριάτικο φύλλο και φέτα.'},
 {id:'tost',n:'Τοστ σε προζυμένιο ψωμί',p:3.4,h:9,t:'Γραβιέρα, ντομάτα, ρίγανη.'},
 {id:'keik',n:'Κέικ λεμόνι',p:2.8,h:11,t:'Κομμένο σε χοντρή φέτα.'},
 {id:'milopita',n:'Μηλόπιτα',p:3.2,h:12,t:'Χλιαρή, με κανέλα.'}];
const ALL=[...DRINKS,...FOOD],money=v=>v.toFixed(2).replace('.',',')+' €';
const bag={get(){try{return JSON.parse(localStorage.dentro||'{}')}catch{return this.m||{}}},set(b){this.m=b;try{localStorage.dentro=JSON.stringify(b)}catch{}count()},
 add(id,k=1){const b=this.get();b[id]=Math.min(20,Math.max(0,(b[id]||0)+k));if(!b[id])delete b[id];this.set(b)},lines(){const b=this.get();return ALL.filter(x=>b[x.id]>0).map(x=>({...x,q:b[x.id]}))}};
const count=()=>{const n=bag.lines().reduce((s,x)=>s+x.q,0);document.querySelectorAll('.bag').forEach(b=>{b.querySelector('b').textContent=n;b.setAttribute('aria-label',`Παραγγελία, ${n} ${n==1?'προϊόν':'προϊόντα'}`)})};
const addButton=x=>`<button class="add" type="button" data-add="${x.id}">Το θέλω<span class="vh">, ${x.n}</span></button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;bag.add(b.dataset.add);b.classList.add('did');b.firstChild.data='Μπήκε';clearTimeout(b._t);b._t=setTimeout(()=>{b.classList.remove('did');b.firstChild.data='Το θέλω'},1100)});
document.querySelectorAll('.shelf').forEach(s=>{
 s.innerHTML=DRINKS.map(x=>`<li><div class="col" aria-hidden="true">${x.l.map(l=>`<span class="${l[1]}" style="flex-grow:${l[2]}">${l[0]}</span>`).join('')}<span class="air" style="flex-grow:${28-x.l.reduce((s,l)=>s+l[2],0)}"></span></div><div class="what"><h3>${x.n}</h3><p>${x.t}<span class="vh"> Έχει μέσα: ${x.l.map(l=>l[0]).join(', ')}.</span></p><div class="row"><span class="price">${money(x.p)}</span>${addButton(x)}</div></div></li>`).join('');
 const li=[...s.children];
 document.querySelectorAll('[data-shelf]').forEach(b=>b.onclick=()=>s.scrollBy({left:b.dataset.shelf*li[0].offsetWidth*(innerWidth>900?2:1),behavior:'smooth'}))});
count();addEventListener('pageshow',count);
