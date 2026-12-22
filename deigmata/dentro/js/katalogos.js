document.querySelector('#food').innerHTML=FOOD.map(x=>`<li><h3>${x.n}</h3><p>${x.t}</p><span class="price">${money(x.p)}</span>${addButton(x)}</li>`).join('');
/* three answers, one coffee */
const PICK={z00:'espresso',z01:'filtrou',z10:'makiato',z11:'kapoutsino',z20:'late',z21:'late',k00:'freddo',k01:'freddo',k10:'freddok',k11:'freddok',k20:'sokolata',k21:'sokolata'};
const WHY={espresso:'Βγαίνει σε μισό λεπτό και πίνεται σε δύο γουλιές.',filtrou:'Θέλει τέσσερα λεπτά να περάσει, αλλά κρατάει μισή ώρα.',makiato:'Γρήγορος, με μια κουταλιά αφρόγαλα.',kapoutsino:'Λίγο γάλα, πολύς αφρός. Αφήστε μας να σας κάνουμε και το δεντράκι.',late:'Το πιο μαλακό που έχουμε.',freddo:'Διπλός εσπρέσο με πάγο, χωρίς γάλα.',freddok:'Ο ίδιος καφές με κρύο αφρόγαλα από πάνω.',sokolata:'Δεν είναι καφές, αλλά πολύ γάλα έχει.'};
const ask=document.querySelector('#ask'),ans=document.querySelector('#ans');
function tell(){const v=n=>ask.querySelector(`[name=${n}]:checked`).value,x=DRINKS.find(d=>d.id==PICK[v('t')+v('g')+v('o')]);ans.innerHTML=`<div class="col" aria-hidden="true">${x.l.map(l=>`<span class="${l[1]}" style="flex-grow:${l[2]}">${l[0]}</span>`).join('')}</div><div><h3>${x.n}</h3><p>${WHY[x.id]}</p>${addButton(x)}</div>`}
ask.onchange=tell;tell();
