(()=>{const $=s=>document.querySelector(s),list=$('#list'),lines=$('#lines');
list.innerHTML=ALL.map(x=>`<div class="it"><b>${x.n}</b><span>${money(x.p)}</span><span class="q"><button type="button" data-k="-1" data-id="${x.id}" aria-label="Ένα λιγότερο, ${x.n}">−</button><output>0</output><button type="button" data-k="1" data-id="${x.id}" aria-label="Ένα ακόμα, ${x.n}">+</button></span></div>`).join('');
const shown={};function draw(){const b=bag.get(),L=bag.lines();list.querySelectorAll('.q').forEach(q=>{const id=q.firstChild.dataset.id,n=b[id]||0;q.children[1].textContent=n;q.firstChild.disabled=!n});
 for(const li of [...lines.children])if(!L.some(x=>x.id==li.dataset.id))li.remove();
 for(const x of L){let li=lines.querySelector(`[data-id="${x.id}"]`);if(!li){li=document.createElement('li');li.dataset.id=x.id;li.innerHTML='<span></span><span></span><span></span>';lines.append(li)}li.children[0].textContent=x.q+'×';li.children[1].textContent=x.n+(x.h>7?`, από τις ${x.h}:00`:'');li.children[2].textContent=money(x.q*x.p)}
 if(!L.length)lines.innerHTML='<li><span></span><span>Ακόμα τίποτα. Πατήστε + σε ό,τι θέλετε.</span></li>';else lines.querySelector('li:not([data-id])')?.remove();
 /* nothing is promised before it comes out of the oven */
 const t0=Math.max(from,...L.map(x=>(x.h||0)*60)),s=$('#time'),was=s.value;if(+s.dataset.t!==t0){s.dataset.t=t0;s.length=0;for(let t=t0;t<=14*60+50;t+=10)s.add(new Option(`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}, ${w}`));if([...s.options].some(o=>o.value===was))s.value=was}
 $('#sum').textContent=money(L.reduce((s,x)=>s+x.q*x.p,0))}
list.onclick=e=>{const b=e.target.closest('button');if(!b)return;bag.add(b.dataset.id,+b.dataset.k);$('#ok').hidden=true;draw()};
/* next open day, every ten minutes, never sooner than ten minutes from now */
const now=new Date,day=new Date(now);let from=7*60+10;const m=now.getHours()*60+now.getMinutes();if(now.getDay()!=1&&m<14*60+40)from=Math.max(from,Math.ceil((m+10)/10)*10);else do day.setDate(day.getDate()+1);while(day.getDay()==1);
const w=day.toDateString()==now.toDateString()?'σήμερα':day.toLocaleDateString('el-GR',{weekday:'long'});
$('#send').onclick=()=>{const bad=t=>{$('#bad').textContent=t;$('#bad').hidden=!t};$('#ok').hidden=true;if(!bag.lines().length)return bad('Βάλτε πρώτα κάτι στην παραγγελία.');const n=$('#who').value.trim();if(!n){bad('Γράψτε ένα όνομα, για να το φωνάξουμε στον πάγκο.');$('#who').focus();return}bad('');
 $('#ok').textContent=`Έτοιμο, ${n}. Θα σας περιμένει στις ${$('#time').value}. (Αυτό είναι δείγμα, δεν στάλθηκε τίποτα.)`;$('#ok').hidden=false;$('#ok').focus()};
draw();addEventListener('pageshow',draw)})();
