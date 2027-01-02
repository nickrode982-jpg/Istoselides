{
const $=i=>document.getElementById(i),eur=n=>SITE.eur(Math.round(n)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(ME.name)$('name').lastChild.textContent=ME.name;
for(const [k,href,label] of [['phone',v=>'tel:'+v.replace(/[^+\d]/g,''),'Κλήση'],['viber',v=>'viber://chat?number='+encodeURIComponent(v.replace(/[^+\d]/g,'')),'Viber'],['email',v=>'mailto:'+v,'Email']])
  if(ME[k]){const a=document.createElement('a'),s=document.createElement('span');a.href=href(ME[k]);s.textContent=label;a.append(s,ME[k]);if(k==='email')a.id='to';a.onclick=()=>SITE.hit('contact');$('me').append(a)}
// the form goes to our own server when there is one, otherwise through Formspree, otherwise it stays hidden
if(ME.form){$('f').hidden=false;$('via').hidden=false;$('note').hidden=true}
SITE.server().then(s=>{if(s!==null){$('f').hidden=false;$('via').hidden=$('note').hidden=true}});
if(!$('me').children.length)$('me').textContent='Λείπουν τα στοιχεία επικοινωνίας: συμπλήρωσέ τα στο αρχείο me.js πριν ανεβάσεις τη σελίδα.';

// one month, one source for the panel and the guest's page. 1 July 2027 is a Thursday
const lead=3,day=Array.from({length:31},(_,i)=>({p:[4,5].includes((i+lead)%7)||i>14?95:85,x:[8,9,10,20,21].includes(i)}));let on=14;
const wd=['Δε','Τρ','Τε','Πε','Πα','Σα','Κυ'].map(d=>`<em>${d}</em>`).join(''),at=i=>i?'':` style="grid-column-start:${lead+1}"`;
$('own').innerHTML=wd+day.map((_,i)=>`<button type="button" data-i="${i}"${at(i)}></button>`).join('');
$('guest').innerHTML=wd+day.map((_,i)=>`<span${at(i)}>${i+1}<small></small></span>`).join('');
const mine=[...$('own').querySelectorAll('button')],win=[...$('guest').querySelectorAll('span')];
function draw(t,last=-1){
  day.forEach((d,i)=>{const b=mine[i],w=win[i];b.className=d.x?'x':'';b.setAttribute('aria-pressed',i===on);b.innerHTML=`${i+1}<span class="vh"> Ιουλίου, ${d.x?'κλειστή':''}</span><small${d.x?' aria-hidden="true"':''}>${d.x?'×':d.p}</small>${d.x?'':'<span class="vh"> ευρώ</span>'}`;
    w.className=(d.x?'x':'')+(i===last?' new':'');w.lastChild.textContent=d.x?'':d.p+'\u00a0€'});
  const d=day[on];$('val').textContent=d.x?'–':eur(d.p);$('less').disabled=$('more').disabled=d.x;$('shut').textContent=d.x?'Άνοιγμα':'Κλείσιμο';$('hint').textContent=t;
}
$('own').onclick=e=>{const b=e.target.closest('button');if(!b)return;on=+b.dataset.i;draw(`${on+1} Ιουλίου. Αλλάξτε την τιμή ή ${day[on].x?'ανοίξτε':'κλείστε'} τη μέρα.`)};
const price=n=>()=>{const d=day[on];d.p=Math.min(300,Math.max(20,d.p+n));draw(`${on+1} Ιουλίου: ο επισκέπτης βλέπει τώρα ${eur(d.p)}.`,on)};
$('less').onclick=price(-5);$('more').onclick=price(5);
$('shut').onclick=()=>{const d=day[on];d.x=!d.x;draw(d.x?`${on+1} Ιουλίου: κλειστή. Κανείς δεν μπορεί να τη ζητήσει.`:`${on+1} Ιουλίου: ανοιχτή ξανά, με ${eur(d.p)}.`,on)};
draw('Διαλεγμένη: 15 Ιουλίου. Πατήστε +5 ή «Κλείσιμο».');

const sum=()=>{const v=+$('inc').value;$('incv').textContent=eur(v);$('com').textContent=eur(v*.15);$('sav').textContent=eur(v*.15/4)};$('inc').oninput=sum;sum();

// 15% of twenty nights is three
$('nights').innerHTML='<i></i>'.repeat(20);

// samples: a row that starts at the text and stops at its last phone
const list=$('phones'),items=[...list.children],gbs=[...document.querySelectorAll('.gb')],left=x=>x.offsetLeft-items[0].offsetLeft;let mid=0;
const near=()=>{const at=list.scrollLeft;mid=items.reduce((b,x,j)=>Math.abs(left(x)-at)<Math.abs(left(items[b])-at)?j:b,0);gbs[0].disabled=at<4;gbs[1].disabled=at+list.clientWidth>list.scrollWidth-4};
const to=i=>list.scrollTo({left:left(items[Math.max(0,Math.min(items.length-1,i))]),behavior:calm?'auto':'smooth'});
list.addEventListener('scroll',near,{passive:true});addEventListener('resize',near);near();
gbs.forEach(b=>b.onclick=()=>to(mid+ +b.dataset.dir));
list.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();to(mid+d)}});

if(calm)$('nights').classList.add('off');else new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();$('nights').classList.add('off')}},{rootMargin:'0px 0px -45%'}).observe($('nights'));

// the visitor's own name becomes a site while they type; until then it shows a few made-up ones
const K={vila:['alismari/img/hero.jpg','Η βίλα  Παροχές  Κρατήσεις','Όλο το σπίτι δικό σας, με πισίνα','Δείτε ημερομηνίες',/βιλ|vil/],
 domatia:['elati/img/summer.jpg','Δωμάτια  Τιμές  Χάρτης','Ένα δωμάτιο με το ηλιοβασίλεμα μέσα','Βρείτε δωμάτιο',/δωματ|ενοικ|room|studio|στουντ/],
 xenonas:['elati/img/chalet.jpg','Ο ξενώνας  Δωμάτια  Γύρω μας','Ξύλο, τζάκι και η λίμνη μπροστά σας','Κλείστε διαμονή',/ξενων|πανσιον|hotel|ξενοδ|σαλε|chalet/],
 taverna:['../img/p/taverna.webp','Κατάλογος  Το μαγαζί  Ώρες','Ψάρι και μαγειρευτά, κάθε μέρα','Δείτε τον κατάλογο',/ταβερν|εστιατ|ψησταρ|μεζεδ|ουζερ|taver|restaurant/],
 kafe:['dentro/img/pagkos.jpg','Κατάλογος  Το μαγαζί  Ώρες','Καφές από τις 7 το πρωί','Παραγγείλτε',/καφε|cafe|coffee|μπαρ/],
 fournos:['dentro/img/krouasan.jpg','Ψωμιά  Γλυκά  Ώρες','Το πρώτο ταψί βγαίνει στις 7','Δείτε τι έχει σήμερα',/φουρν|αρτο|ψωμ|bak|ζαχαρ/]};
const biz=$('biz'),site=$('site'),hero=$('top'),big=$('big'),pen=document.createElement('canvas').getContext('2d');let kind='vila',yours=false,chose=false;
const {plain}=DOC,web=s=>DOC.web(s)||'to-onoma-sas';
// a wheat ear in Φ, a cup for Ο, a fish for the last α: the letter stays, its picture is drawn over it
const MARK={fournos:t=>t.search(/^Φ/),kafe:t=>t.search(/\sΟ\s/)+1||-1,taverna:t=>/\s\S*α$/.test(t)?t.length-1:-1};
function name(t){const at=MARK[kind]?.(t)??-1;if(at<0)return big.textContent=t;const i=document.createElement('i');i.className='mk';i.textContent=t[at];big.replaceChildren(t.slice(0,at),i,t.slice(at+1))}
// the largest size at which the name fills its place, on one line or two. The bakery and the café keep one line unless the name is very long
function fit(){const t=(biz.value.trim()||'Το όνομά σας').replace(/\s+/g,' '),y=getComputedStyle(big),box=site.querySelector('.pg'),w=(box.clientWidth-52)*(kind==='taverna'?.55:1),h=box.clientHeight*(w<400?.33:.40);pen.font=`${y.fontWeight} 100px ${y.fontFamily}`;
 const wide=s=>pen.measureText(s).width/100,size=l=>Math.min(w/Math.max(...l.map(wide)),h/(l.length*1.02),230);let best=[t];const q=t.split(' ');for(let i=1;i<q.length;i++){const l=[q.slice(0,i).join(' '),q.slice(i).join(' ')];if(size(l)>size(best)*(['fournos','kafe'].includes(kind)?2.2:1.12))best=l}
 big.style.fontSize=Math.max(20,size(best)*.97)+'px';name(best.join('\n'));$('logo').textContent=t;$('url').textContent=`www.${web(t)}.gr`;site.setAttribute('aria-label',`Παράδειγμα ιστοσελίδας για: ${t}`);
 // a shop often needs only the menu: the builder opens with the same name
 const n=typed();$('self').hidden=!n||!['taverna','kafe','fournos'].includes(kind);$('self').href=`katalogos/?${new URLSearchParams({n})}`}
function show(k){kind=k;const [src,menu,tag,b]=K[k];hero.dataset.k=site.dataset.k=k;let im=site.querySelector(`img[data-k=${k}]`);if(!im){im=new Image;im.alt='';im.dataset.k=k;im.src='deigmata/'+src;site.querySelector('.pg').prepend(im)}
 const on=()=>{if(kind===k)site.querySelectorAll('img').forEach(i=>i.classList.toggle('on',i===im))};im.complete?on():im.onload=on;$('menu').textContent=menu.replaceAll('  ','\u2003');$('tag').textContent=tag;$('sb').textContent=b;document.querySelectorAll('#kinds button').forEach(x=>{const is=x.dataset.k===k;x.setAttribute('aria-pressed',is);if(is)$('kinds').scrollTo({left:x.offsetLeft-$('kinds').offsetLeft-60,behavior:calm?'auto':'smooth'})});fit()}
const guess=()=>{const p=plain(biz.value),k=Object.keys(K).find(k=>K[k][4].test(p));if(k&&k!==kind&&!chose)show(k);else fit()};
const DEMO=[['vila','Βίλα Μελτέμι'],['taverna','Ταβέρνα Το Κύμα'],['kafe','Καφέ Ο Πλάτανος'],['domatia','Δωμάτια Ανατολή'],['fournos','Φούρνος Το Σιτάρι'],['xenonas','Ξενώνας Βελανιδιά']];let turn=0,timer,inView=true;
const later=(f,t)=>{clearTimeout(timer);timer=setTimeout(f,t)};
function type(){if(yours||calm||!inView||document.hidden)return;const v=biz.value,n=DEMO[(turn+1)%DEMO.length];if(v&&!n[1].startsWith(v)){biz.value=v.slice(0,-1);fit();return later(type,34)}
 if(kind!==n[0])show(n[0]);if(v.length<n[1].length){biz.value=n[1].slice(0,v.length+1);fit();return later(type,85)}turn++;later(type,3200)}
biz.onfocus=()=>{if(yours!==true){yours=true;clearTimeout(timer);biz.value='';fit()}};biz.oninput=()=>{guess();$('share').hidden=!typed()};biz.onkeydown=e=>{if(e.key==='Enter')biz.blur()};
$('kinds').onclick=e=>{const b=e.target.closest('button');if(!b)return;clearTimeout(timer);chose=true;if(yours!==true){yours='demo';biz.value=DEMO.find(d=>d[0]===b.dataset.k)[1]}show(b.dataset.k)};
const typed=()=>yours===true?biz.value.trim():'';
// a link that opens this page with the name already on it: ?n=name&k=kind
$('share').onclick=async()=>{const url=`${SITE.base}?${new URLSearchParams({n:typed(),k:kind})}`,b=$('share');if(navigator.share&&matchMedia('(pointer:coarse)').matches)return navigator.share({title:typed(),url}).catch(()=>{});if(await SITE.copy(url)){b.textContent='Ο σύνδεσμος αντιγράφηκε';setTimeout(()=>{b.textContent='Στείλτε το σε κάποιον'},2500)}};
biz.addEventListener('blur',()=>{if(typed().length>2)SITE.hit('named')},{once:true});
$('want').onclick=()=>{const n=typed();if(n)letter(`Ιστοσελίδα για: ${n}`,`Θα ήθελα ένα δείγμα για: ${n}.\n\nΒρίσκεται: \nΣύνδεσμος ή φωτογραφίες: `,`Δείγμα για «${n}».`)};
const q=new URLSearchParams(location.search),given=(q.get('n')||'').replace(/\s+/g,' ').trim().slice(0,45);
if(given){yours=true;biz.value=given;$('share').hidden=false}
show(Object.hasOwn(K,q.get('k'))?q.get('k'):given&&Object.keys(K).find(k=>K[k][4].test(plain(given)))||'vila');new ResizeObserver(fit).observe(site);document.fonts.ready.then(fit);document.fonts.addEventListener('loadingdone',fit);later(type,3600);
new IntersectionObserver(([e])=>{const was=inView;inView=e.isIntersecting;if(inView&&!was&&!yours)later(type,1200)}).observe(hero);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!yours)later(type,1200)});

// a message ready to send, in the email link and in the form
// what the visitor wrote by hand stays: another choice changes only the opening of a message that has been filled in
let ready='',head='—',subj='Ιστοσελίδα',asked=false,liked='';
// the email link carries what the form shows, corrections included, and a partner's code even when nothing was chosen
const link=()=>{const a=$('to'),t=$('c-txt').value,r=SITE.ref(),b=t+(r&&!t.includes(r)?`\n\n(Από συνεργάτη: ${r})`:'');if(a)a.href=b?SITE.mail(subj,b):'mailto:'+ME.email};
$('c-txt').oninput=link;link();
// the choice itself, for when the greeting before it was rewritten by hand
const core=s=>s.replace(/^Καλησπέρα σας\. /,'');
function letter(subject,body,note){asked=false;subj=subject;const t=$('c-txt').value;
  // after «back» the browser keeps the text and not what we know about it
  if(!ready&&/^Καλησπέρα σας\. (?:Με ενδιαφέρει|Μου άρεσε|Θα ήθελα ένα δείγμα)/.test(t))head=t.split('\n\n')[0];
  const m='Καλησπέρα σας. '+body+(SITE.ref()?`\n(Από συνεργάτη: ${SITE.ref()})`:''),top=m.split('\n\n')[0],full=ready&&t.includes(ready)?t.replace(ready,()=>m):t.startsWith(head)?top+t.slice(head.length):head!=='—'&&t.includes(core(head))?t.replace(core(head),()=>core(top)):t.trim()?m+'\n\n'+t.trim():m;ready=m;head=top;$('pick').hidden=false;$('pick').textContent=`${note} ${$('f').hidden?'Το μήνυμα είναι έτοιμο: δείτε το και στείλτε το από κάτω, ή πείτε μου τα στο τηλέφωνο.':'Το μήνυμα είναι έτοιμο στη φόρμα. Γράψτε όνομα και τηλέφωνο και στείλτε το.'}`;$('c-txt').value=full;$('note').textContent='Δείτε και στείλτε το μήνυμα';if(typed())$('c-biz').value=typed();link()}
// where no server takes the form, the same message opens in a window and leaves from the visitor's own email or Viber
$('note').onclick=()=>{const own=s=>s.replace(`\n\n(Από συνεργάτη: ${SITE.ref()})`,'').replace(`\n(Από συνεργάτη: ${SITE.ref()})`,'');
  SITE.order({title:'Πείτε μου για το μέρος σας',lead:'Συμπληρώστε ό,τι θέλετε και στείλτε το με το δικό σας email ή Viber.',kind:$('c-txt').value?subj:'Ιστοσελίδα',text:own($('c-txt').value)||`Καλησπέρα σας. Θα ήθελα ένα δωρεάν δείγμα.\n\nΗ επιχείρησή μου λέγεται: ${typed()}\nΒρίσκεται: \nΣύνδεσμος ή φωτογραφίες: \n\nΤο όνομά μου: \nΤηλέφωνο: `});
  // what is corrected there is kept for the next opening
  document.querySelector('dialog.send textarea').oninput=e=>{if(!ready)head='Καλησπέρα σας. Θα ήθελα ένα δωρεάν δείγμα.';$('c-txt').value=e.target.value;link()}}

// from a sample: ?d=folder starts the message about it
{const d=q.get('d'),b=/^[a-z]+$/.test(d||'')&&document.querySelector(`#phones a[href="deigmata/${d}/index.html"] b`);if(b)SITE.server().then(()=>{liked=b.textContent;letter(`Ιστοσελίδα όπως: ${b.textContent}`,`Μου άρεσε το δείγμα «${b.textContent}» και θέλω κάτι αντίστοιχο.\n\nΗ επιχείρησή μου λέγεται: \nΒρίσκεται: \nΣύνδεσμος ή φωτογραφίες: `,`Θέλετε κάτι σαν το «${b.textContent}».`);$('mail').scrollIntoView()})}

// choosing a package shows the extras and the sum under its own group; the button writes the message
const packs=[...document.querySelectorAll('.bells .opt input')],boxes=[...$('extra').querySelectorAll('input')];let pack;
const picked=()=>boxes.filter(b=>b.checked&&!b.closest('label').hidden),cost=()=>{const once=+pack.dataset.p.match(/\((\d+)/)[1]+picked().filter(b=>!('year'in b.dataset)).reduce((s,b)=>s+ +b.value,0),year=picked().some(b=>'year'in b.dataset);return`${eur(once)} μία φορά, ${pack.closest('.shopb')?25:30} € τον μήνα${year?' και 90 € κάθε άνοιξη':''}`};
const total=()=>{$('sumup').innerHTML='<b></b><span></span>';$('sumup').firstChild.textContent=cost();$('sumup').lastChild.textContent=[pack.dataset.p.replace(/ \(.*/,''),...picked().map(b=>b.dataset.x.toLowerCase().replace('google','Google'))].join(' + ');
  // once the message is written, it follows every change of mind
  if(asked)write()};
packs.forEach(b=>b.onchange=()=>{const first=!pack;pack=b;b.closest('.bp').append($('extra'),$('total'));packs.forEach(o=>o.parentNode.classList.toggle('on',o===b));$('extra').hidden=$('total').hidden=false;$('extra').querySelectorAll('[data-shop]').forEach(l=>{l.hidden=!b.closest('.shopb')});total();if(first)SITE.hit('package');
  // with the arrow keys the choice itself stays in view: centred, since the browser is still scrolling to where it stood before the extras moved
  const keys=b.matches(':focus-visible');setTimeout(()=>(keys?b.parentNode:$('extra')).scrollIntoView({block:keys?'center':'nearest',behavior:calm?'auto':'smooth'}),60)});
$('extra').onchange=total;
const write=()=>{const p=pack.dataset.p,x=picked();letter('Ιστοσελίδα: '+p,`Με ενδιαφέρει: ${p}.${x.length?`\nΜαζί με: ${x.map(b=>`${b.dataset.x} (${b.value} €)`).join(', ')}.`:''}\nΣύνολο: ${cost()}.${liked?`\nΜου άρεσε το δείγμα «${liked}».`:''}\n\nΗ επιχείρησή μου λέγεται: ${typed()}\nΒρίσκεται: \nΣύνδεσμος ή φωτογραφίες: `,`Διαλέξατε: ${$('sumup').lastChild.textContent}, ${cost()}.`);asked=true};
$('go').onclick=()=>{write();($('f').hidden?$('mail'):$('f')).scrollIntoView({behavior:calm?'auto':'smooth'});$('pick').tabIndex=-1;$('pick').focus({preventScroll:true})};

// our server, or formspree.io, takes the message and emails it
$('f').onsubmit=async e=>{e.preventDefault();const need=[$('c-name'),$('c-to')],to=$('c-to').value.trim(),say=t=>$('msg').textContent=t;
  need[0].setAttribute('aria-invalid',!need[0].value.trim());need[1].setAttribute('aria-invalid',!(/^\S+@\S+\.\S+$/.test(to)||to.replace(/\D/g,'').length>=10));
  const bad=need.find(i=>i.getAttribute('aria-invalid')==='true');if(bad){say('Συμπληρώστε το όνομά σας και ένα σωστό τηλέφωνο ή email.');return bad.focus()}
  $('send').disabled=true;say('Αποστολή…');
  try{const s=await SITE.server();if(!s&&!ME.form)throw 0;const r=s?await SITE.call('lead',{method:'POST',body:{name:$('c-name').value,to,kind:'Ιστοσελίδα',biz:$('c-biz').value,text:$('c-txt').value,ref:SITE.ref(),site:$('f').elements._gotcha.value}}):await fetch(ME.form,{method:'POST',headers:{Accept:'application/json'},body:new FormData($('f'))});if(!r.ok)throw r.status;SITE.hit('lead');$('f').reset();$('pick').hidden=true;ready='';head='—';asked=false;link();say('Ευχαριστώ! Το μήνυμα στάλθηκε και θα σας απαντήσω σύντομα.')}
  catch(e){say(e===429?SITE.FULL:'Δεν στάλθηκε. Δοκιμάστε ξανά σε λίγο, ή με email ή τηλέφωνο.');
    const ways=document.createElement('span');for(const [on,t,href] of [[ME.email,'Με email',()=>$('to').href],[ME.phone,'Κλήση',()=>'tel:'+SITE.digits(ME.phone)]])if(on){const a=document.createElement('a');a.className='btn o';a.textContent=t;a.href=href();a.onclick=()=>{a.href=href()};ways.append(a)}$('msg').append(ways)}
  $('send').disabled=false};
}
