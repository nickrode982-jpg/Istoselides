// The working part of the page: language, prices, calendar and booking request. It finds its places in index.html by id and data-…, so the design around them is free.
{
const $=i=>document.getElementById(i),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const all=(s,f)=>document.querySelectorAll(s).forEach(f),tel=CLIENT.phone,fit=r=>r.few?.upTo||0;
// p = [low, mid, high] per night; p2 = the same room for few guests. The owner changes them in /admin.
const ROOMS=CLIENT.rooms.map(r=>({...r,p:r.prices,p2:r.few?.prices})),SEASON=CLIENT.seasons.months;
// from /admin: nights closed per room (Set of 'YYYY-MM-DD'), and the owner's price for single dates per rate (id, or id2 for few guests)
const CLOSED={},SPECIAL={},NOTICE={};
// fewest nights per season, by the day of arrival; the owner sets it in /admin
let MIN=[1,1,1];
const T={
el:{night:['βράδυ','βράδια'],ppl:['άτομο','άτομα'],pick:'Διαλέξτε ημερομηνίες',pickOut:'Διαλέξτε την ημέρα αναχώρησης',min:n=>`Γι’ αυτές τις ημερομηνίες μένετε τουλάχιστον ${n} βράδια`,wd:['Δε','Τρ','Τε','Πε','Πα','Σα','Κυ'],arr:'άφιξη',dep:'αναχώρηση',na:'μη διαθέσιμη',stale:'Δεν φόρτωσαν οι σημερινές τιμές και η διαθεσιμότητα. Όσα βλέπετε είναι ενδεικτικά· θα σας τα επιβεβαιώσει η ιδιοκτήτρια.',cn:(n,p)=>`Οι τιμές είναι για: ${n}, ${p} ${p===1?'άτομο':'άτομα'}.`,tooMany:n=>`Χωρά έως ${n} άτομα`,from:'από ',fit:n=>`το βράδυ, για ${n} ${n===1?'άτομο':'άτομα'}`,bigger:n=>`Δοκιμάστε: ${n}`,taken:'Δεν είναι διαθέσιμο αυτές τις μέρες',other:'Δοκιμάστε άλλες ημερομηνίες ή άλλο κατάλυμα',s:['χαμηλή','μέση','υψηλή'],sp:'τιμή ημερομηνίας',seas:s=>`Χαμηλή περίοδος: ${s[0]} · Μέση: ${s[1]} · Υψηλή: ${s[2]}.`,hours:`Άφιξη από τις ${CLIENT.arrive}, αναχώρηση έως τις ${CLIENT.leave}`,need:'Συμπληρώστε όνομα και σωστό email.',ok:(n,m,t)=>`Ευχαριστούμε, ${n}. Το αίτημά σας στάλθηκε· θα σας απαντήσουμε στο ${m} για να επιβεβαιώσουμε τη διαμονή (${t}).`,wait:'Αποστολή…',fail:`Εδώ σταματάει το δείγμα. Στην κανονική σελίδα το αίτημα πηγαίνει στην ιδιοκτήτρια.`,sw:'Switch to English'},
en:{night:['night','nights'],ppl:['guest','guests'],pick:'Choose your dates',pickOut:'Now choose your departure day',min:n=>`Stays on these dates are at least ${n} nights`,wd:['Mo','Tu','We','Th','Fr','Sa','Su'],arr:'arrival',dep:'departure',na:'not available',stale:'Today’s rates and availability did not load. What you see is indicative; the owner will confirm it.',cn:(n,p)=>`Prices are for: ${n}, ${p} ${p===1?'guest':'guests'}.`,tooMany:n=>`Sleeps up to ${n}`,from:'from ',fit:n=>`a night, for ${n} ${n===1?'guest':'guests'}`,bigger:n=>`Try: ${n}`,taken:'Not available on these dates',other:'Try other dates or other accommodation',s:['low','mid','high'],sp:'date rate',seas:s=>`Low season: ${s[0]} · Mid: ${s[1]} · High: ${s[2]}.`,hours:`Check-in from ${CLIENT.arrive}, check-out by ${CLIENT.leave}`,need:'Please add your name and a valid email.',ok:(n,m,t)=>`Thank you, ${n}. Your request has been sent; we'll reply to ${m} to confirm your stay (${t}).`,wait:'Sending…',fail:`This is where the sample stops. On a real site the request goes to the owner.`,sw:'Αλλαγή σε Ελληνικά'}};
// view = first month shown in the calendar. stale = the owner's prices and closed dates did not load
const now=new Date();
let lang=root.lang==='en'?'en':'el',room=ROOMS[0].id,total=0,view=new Date(now.getFullYear(),now.getMonth(),1),stale=false;
const pad=n=>String(n).padStart(2,'0'),loc=x=>`${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`,day=s=>new Date(s+'T12:00');
const fmt=n=>lang==='el'?Math.round(n).toLocaleString('el-GR')+' €':'€'+Math.round(n).toLocaleString('en-GB');
const go=id=>$(id).scrollIntoView({behavior:calm?'auto':'smooth'});
all('[data-tel]',a=>{a.textContent=tel;a.href='tel:'+tel.replace(/[^+\d]/g,'')});
// the bar in the opening, if the design has one, mirrors the form's guests; its dates button leads to the calendar
const PAIRS=[['q-ad','b-ad'],['q-ch','b-ch']],SYNC=PAIRS.filter(([q])=>$(q)),MAX=Math.max(...ROOMS.map(r=>r.max));
for(const [q,b] of PAIRS)for(const s of [$(q),$(b)])if(s){const ad=b==='b-ad';for(let n=ad?1:0;n<=(ad?MAX:MAX-1);n++)s.add(new Option(n,n,false,ad&&n===Math.min(2,MAX)))}
// few guests pay the room's lower rate if it has one; a date the owner priced in /admin overrides the season price
const rateOf=()=>{const r=ROOMS.find(x=>x.id===room),ppl=+$('b-ad').value+ +$('b-ch').value,few=ppl<=fit(r);return{r,ppl,ps:few?r.p2:r.p,sp:SPECIAL[r.id+(few?'2':'')]||{}}};

$('rsel').innerHTML=ROOMS.map(r=>`<button type="button" data-r="${r.id}" aria-pressed="${r.id===room}"><span class="gr">${r.el}</span><span class="en">${r.en}</span><small data-from="${r.id}"></small></button>`).join('');
const pick=id=>{room=id;$('rsel').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===id));calc()};
$('rsel').onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.r)};
all('[data-book]',b=>b.onclick=()=>{pick(b.dataset.book);go('book')});

const bigger=ppl=>ROOMS.find(x=>x.max>=ppl);
function cards(){const ppl=+$('b-ad').value+ +$('b-ch').value,L=T[lang];
  ROOMS.forEach(r=>{const low=fmt(Math.min(...(ppl<=fit(r)?r.p2:r.p)));all(`[data-from="${r.id}"]`,e=>e.textContent=(e.closest('#rsel')?L.from:'')+low);
    const b=bigger(ppl);all(`[data-fit="${r.id}"]`,e=>e.textContent=ppl<=r.max?L.fit(ppl):L.tooMany(r.max)+(b?'. '+L.bigger(b[lang]):''))})}

function calc(){
  const L=T[lang],{r,ppl,ps,sp}=rateOf(),list=$('s-list'),send=$('send'),i=$('b-in').value,o=$('b-out').value;
  SYNC.forEach(([q,b])=>$(q).value=$(b).value);drawCal();cards();
  const fail=(h,li='')=>{$('s-tot').textContent='–';$('s-h').textContent=h;list.innerHTML=li&&`<li><span>${li}</span></li>`;send.disabled=true};
  if(!i||!o||day(o)<=day(i))return fail(i&&!o?L.pickOut:L.pick);
  if(ppl>r.max){const b=bigger(ppl);return fail(L.tooMany(r.max),b?L.bigger(b[lang]):'')}
  const rows=new Map();let shut=0,n=0,tot=0;
  for(let x=day(i);x<day(o);x.setDate(x.getDate()+1)){const d=loc(x),k=SEASON[x.getMonth()],v=sp[d]??ps[k],lab=d in sp?L.sp:L.s[k],g=rows.get(lab+v)||{lab,v,c:0};
    g.c++;rows.set(lab+v,g);n++;tot+=v;if(CLOSED[room]?.has(d))shut++}
  if(shut)return fail(L.taken,L.other);
  const least=MIN[SEASON[day(i).getMonth()]];if(n<least)return fail(L.min(least));
  send.disabled=false;
  $('s-h').textContent=`${n} ${L.night[n===1?0:1]} · ${ppl} ${L.ppl[ppl===1?0:1]} · ${r[lang]}`;
  $('s-tot').textContent=fmt(tot);total=tot;
  list.innerHTML=[...rows.values()].map(({lab,v,c})=>`<li><span>${c} × ${fmt(v)}, ${lab}</span><span>${fmt(c*v)}</span></li>`).join('');
}
all('.gb',b=>b.onclick=()=>{const g=b.closest('article,section').querySelector('.gal');g.scrollBy({left:+b.dataset.dir*g.clientWidth*.8,behavior:calm?'auto':'smooth'})});

// the booking calendar: tap the arrival day, then the departure day. Every day shows whether it is free and that night's price
// for the chosen apartment and guests; a closed night is struck through in red.
const cm=$('bcal-m');
function drawCal(){
  const L=T[lang],{r,ppl,ps,sp}=rateOf(),i=$('b-in').value,o=$('b-out').value,t=new Date(),today=loc(t),shut=CLOSED[room]||new Set(),out=!!i&&!o,lg=lang==='el'?'el-GR':'en-GB';
  // waiting for the departure day: the stay may end on the first closed night after arrival, never past it
  let stop='9999';if(out)shut.forEach(c=>{if(c>i&&c<stop)stop=c});
  const first=new Date(t.getFullYear(),t.getMonth(),1);if(view<first)view=first;
  $('c-prev').disabled=view<=first;$('c-next').disabled=view>=new Date(t.getFullYear(),t.getMonth()+17,1);
  const f=(s,opt)=>s?day(s).toLocaleDateString(lg,opt):'—',sh={weekday:'short',day:'numeric',month:'short'},dm={day:'numeric',month:'short'};
  $('d-in').querySelector('b').textContent=f(i,sh);$('d-out').querySelector('b').textContent=f(o,sh);
  $('d-in').classList.toggle('on',!i);$('d-out').classList.toggle('on',out);
  if($('q-dv'))$('q-dv').textContent=i?`${f(i,dm)} – ${o?f(o,dm):'…'}`:L.pick;
  const least=i?MIN[SEASON[day(i).getMonth()]]:1;$('c-note').textContent=stale?L.stale:L.cn(r[lang],ppl)+(least>1?` ${L.min(least)}.`:'');
  cm.innerHTML=[0,1].map(k=>{const m=new Date(view.getFullYear(),view.getMonth()+k,1),Y=m.getFullYear(),M=m.getMonth();
    let h=`<div class="mo"><h4>${m.toLocaleDateString(lg,{month:'long',year:'numeric'})}</h4><div class="cg">${L.wd.map(w=>`<span class="wd" aria-hidden="true">${w}</span>`).join('')}${'<span></span>'.repeat((m.getDay()+6)%7)}`;
    for(let d=1,n=new Date(Y,M+1,0).getDate();d<=n;d++){const s=`${Y}-${pad(M+1)}-${pad(d)}`,off=shut.has(s),past=s<today,v=sp[s]??ps[SEASON[M]];
      const dis=past||(out&&s>i?s>stop:off),cls=(off&&!past?'shut ':'')+(s===i||s===o?'end':o&&s>i&&s<o?'rng':'');
      const al=f(s,{weekday:'long',day:'numeric',month:'long'})+(past?'':off?', '+L.na:', '+fmt(v))+(s===i?', '+L.arr:s===o?', '+L.dep:'');
      h+=`<button type="button" tabindex="-1" data-d="${s}" class="${cls}" aria-label="${al}"${dis?' disabled':''}>${d}<small>${past||off?'':v}</small></button>`}
    return h+'</div></div>'}).join('');
  const m0=cm.querySelector('.mo'),tb=(i&&m0.querySelector(`[data-d="${i}"]:not(:disabled)`))||m0.querySelector('button:not(:disabled)');if(tb)tb.tabIndex=0}
cm.onclick=e=>{const b=e.target.closest('button[data-d]');if(!b||b.disabled)return;const s=b.dataset.d,i=$('b-in').value;
  if(i&&!$('b-out').value&&s>i)$('b-out').value=s;else{$('b-in').value=s;$('b-out').value=''}
  calc();cm.querySelector(`[data-d="${s}"]`)?.focus()};
// laptop: while the departure day is being chosen, the stay under the pointer lights up
cm.onpointerover=e=>{const b=e.target.closest('button[data-d]'),i=$('b-in').value,h=b&&!b.disabled&&i&&!$('b-out').value&&b.dataset.d>i?b.dataset.d:'';
  cm.querySelectorAll('button[data-d]').forEach(x=>x.classList.toggle('pre',!!h&&x.dataset.d>i&&x.dataset.d<=h))};
cm.onpointerleave=()=>cm.querySelectorAll('.pre').forEach(x=>x.classList.remove('pre'));
// arrow keys move by day and week, turning the month when needed and skipping days that cannot be picked
cm.onkeydown=e=>{const k={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key],b=e.target.closest('button[data-d]');if(!k||!b)return;e.preventDefault();
  const x=day(b.dataset.d);
  for(let n=0;n<62;n++){x.setDate(x.getDate()+k);const s=loc(x);if(s<loc(new Date()))return;
    let t=cm.querySelector(`[data-d="${s}"]`);if(!t||!t.offsetParent){view=new Date(x.getFullYear(),x.getMonth(),1);drawCal();t=cm.querySelector(`[data-d="${s}"]`)}
    if(t&&!t.disabled){t.focus();return}}};
$('c-prev').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);drawCal()};
$('c-next').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);drawCal()};
if($('q-dates'))$('q-dates').onclick=()=>go('bcal');
['b-ad','b-ch'].forEach(i=>$(i).addEventListener('change',calc));
SYNC.forEach(([q,b])=>$(q).addEventListener('change',()=>{$(b).value=$(q).value;$(b).dispatchEvent(new Event('change'))}));
if($('qb'))$('qb').onsubmit=e=>{e.preventDefault();go('book')};
['b-name','b-mail'].forEach(i=>$(i).addEventListener('input',()=>$(i).removeAttribute('aria-invalid')));
$('send').onclick=async()=>{
  const L=T[lang],nm=$('b-name').value.trim(),ml=$('b-mail').value.trim(),ok=/^\S+@\S+\.\S+$/.test(ml),m=$('msg');
  if(!nm)$('b-name').setAttribute('aria-invalid','true');if(!ok)$('b-mail').setAttribute('aria-invalid','true');
  if(!nm||!ok){m.textContent=L.need;(!nm?$('b-name'):$('b-mail')).focus();return}
  // Netlify Forms takes the POST and emails each field by its name, so the owner gets Greek labels, readable dates and a subject that says it all
  const i=$('b-in').value,o=$('b-out').value,ad=+$('b-ad').value,ch=+$('b-ch').value,n=Math.round((day(o)-day(i))/864e5),rm=ROOMS.find(r=>r.id===room).el;
  const long=s=>day(s).toLocaleDateString('el-GR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),short=s=>day(s).toLocaleDateString('el-GR',{day:'numeric',month:'numeric'});
  $('h-subj').value=`Νέο αίτημα κράτησης: ${rm}, ${short(i)} – ${short(o)} (${n} ${n===1?'βράδυ':'βράδια'}), ${nm}`;
  $('h-room').value=rm;$('h-in').value=long(i);$('h-out').value=long(o);$('h-n').value=n;
  $('h-ppl').value=`${ad} ${ad===1?'ενήλικας':'ενήλικες'}`+(ch?`, ${ch} ${ch===1?'παιδί':'παιδιά'}`:'');
  $('h-est').value=Math.round(total).toLocaleString('el-GR')+(stale?' € (ελέγξτε την: το site δεν είχε φορτώσει τις τιμές σας)':' € (όπως την υπολόγισε το site)');
  $('h-lang').value=lang==='en'?'Αγγλικά: απαντήστε στα αγγλικά':'Ελληνικά';
  // the owner taps this link in the email to get a ready reply in the guest's language (data rides in the #hash, never hits a server)
  $('h-ok').value=location.origin+'/confirm.html#'+new URLSearchParams({n:nm,e:ml,l:lang,r:room,i,o,a:ad,c:ch,t:Math.round(total)});
  $('send').disabled=true;m.textContent=L.wait;
  m.textContent=L.fail;$('send').disabled=false};

const notice=()=>{const t=NOTICE[lang]||NOTICE.el||NOTICE.en;$('notice').hidden=!t;$('notice').textContent=t||''};
const setLang=l=>{lang=l;root.lang=l;$('lang').textContent=l==='el'?'EN':'ΕΛ';$('lang').setAttribute('aria-label',T[l].sw);
  document.querySelectorAll('[data-aria-en]').forEach(e=>{e.dataset.ariaEl??=e.getAttribute('aria-label');e.setAttribute('aria-label',l==='en'?e.dataset.ariaEn:e.dataset.ariaEl)});
  document.querySelectorAll('[data-alt-en]').forEach(im=>{im.dataset.altEl??=im.alt;im.alt=l==='en'?im.dataset.altEn:im.dataset.altEl});
  all('[data-address]',e=>e.textContent=CLIENT.address[l]);all('[data-hours]',e=>e.textContent=T[l].hours);if($('seasons'))$('seasons').textContent=T[l].seas(CLIENT.seasons[l]);
  try{localStorage.setItem('site-lang',l)}catch{}$('msg').textContent='';notice();calc()};
$('lang').onclick=()=>setLang(lang==='el'?'en':'el');

// the owner sets prices and closes dates in /admin (netlify/functions/state.mjs); if that can't be reached, the prices in ROOMS stay and the calendar says so
// ?. because iOS 15 has no AbortSignal.timeout
document.querySelectorAll('a[href="#privacy"]').forEach(a=>a.onclick=()=>{$('privacy').open=true});
fetch('api/state.json',{signal:AbortSignal.timeout?.(5000)}).then(r=>r.ok?r.json():Promise.reject()).then(s=>{
  const ok=p=>Array.isArray(p)&&p.length===3&&p.every(v=>v>=10&&v<=2000);
  ROOMS.forEach(r=>{if(ok(s.prices?.[r.id]))r.p=s.prices[r.id];if(r.p2&&ok(s.prices?.[r.id+'2']))r.p2=s.prices[r.id+'2'];CLOSED[r.id]=new Set(s.closed?.[r.id]||[])});
  Object.assign(SPECIAL,s.special);Object.assign(NOTICE,s.notice);if(s.min?.length===3)MIN=s.min;notice();
  calc()}).catch(()=>{stale=true;calc()});

setLang(lang);
if($('nav')){const onS=()=>$('nav').classList.toggle('solid',scrollY>8);addEventListener('scroll',onS,{passive:true});onS()}
}
