{
const $=i=>document.getElementById(i),eur=n=>Math.round(n).toLocaleString('el-GR')+' €',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(ME.name)$('name').textContent=ME.name;
for(const [k,href,label] of [['phone',v=>'tel:'+v.replace(/[^+\d]/g,''),'Κλήση'],['viber',v=>'viber://chat?number='+encodeURIComponent(v.replace(/[^+\d]/g,'')),'Viber'],['email',v=>'mailto:'+v,'Email']])
  if(ME[k]){const a=document.createElement('a'),s=document.createElement('span');a.href=href(ME[k]);s.textContent=label;a.append(s,ME[k]);if(k==='email')a.id='to';$('me').append(a)}
if(ME.form)$('f').hidden=false;
else if(!$('me').children.length)$('me').textContent='Λείπουν τα στοιχεία επικοινωνίας: συμπλήρωσέ τα στο αρχείο me.js πριν ανεβάσεις τη σελίδα.';

// one month, one source for the panel and the guest's page. 1 July 2027 is a Thursday
const lead=3,day=Array.from({length:31},(_,i)=>({p:[4,5].includes((i+lead)%7)||i>14?95:85,x:[8,9,10,20,21].includes(i)}));let on=14;
const wd=['Δε','Τρ','Τε','Πε','Πα','Σα','Κυ'].map(d=>`<em>${d}</em>`).join(''),at=i=>i?'':` style="grid-column-start:${lead+1}"`;
$('own').innerHTML=wd+day.map((_,i)=>`<button type="button" data-i="${i}"${at(i)}></button>`).join('');
$('guest').innerHTML=wd+day.map((_,i)=>`<span${at(i)}>${i+1}<small></small></span>`).join('');
const mine=[...$('own').querySelectorAll('button')],win=[...$('guest').querySelectorAll('span')];
function draw(t,last=-1){
  day.forEach((d,i)=>{const b=mine[i],w=win[i];b.className=d.x?'x':'';b.setAttribute('aria-pressed',i===on);b.setAttribute('aria-label',`${i+1} Ιουλίου, ${d.x?'κλειστή':d.p+' ευρώ'}`);b.innerHTML=`${i+1}<small>${d.x?'×':d.p}</small>`;
    w.className=(d.x?'x':'')+(i===last?' new':'');w.lastChild.textContent=d.x?'':d.p+' €'});
  const d=day[on];$('val').textContent=d.x?'–':eur(d.p);$('less').disabled=$('more').disabled=d.x;$('shut').textContent=d.x?'Άνοιγμα':'Κλείσιμο';$('hint').textContent=t;
}
$('own').onclick=e=>{const b=e.target.closest('button');if(!b)return;on=+b.dataset.i;draw(`${on+1} Ιουλίου. Αλλάξτε την τιμή ή ${day[on].x?'ανοίξτε':'κλείστε'} τη μέρα.`)};
const price=n=>()=>{const d=day[on];d.p=Math.min(300,Math.max(20,d.p+n));draw(`${on+1} Ιουλίου: ο επισκέπτης βλέπει τώρα ${eur(d.p)}.`,on)};
$('less').onclick=price(-5);$('more').onclick=price(5);
$('shut').onclick=()=>{const d=day[on];d.x=!d.x;draw(d.x?`${on+1} Ιουλίου: κλειστή. Κανείς δεν μπορεί να τη ζητήσει.`:`${on+1} Ιουλίου: ανοιχτή ξανά, με ${eur(d.p)}.`,on)};
draw('Διαλεγμένη: 15 Ιουλίου. Πατήστε +5 ή «Κλείσιμο».');

const sum=()=>{const v=+$('inc').value;$('incv').textContent=eur(v);$('com').textContent=eur(v*.15);$('sav').textContent=eur(v*.15/4)};$('inc').oninput=sum;sum();

// 15% of twenty nights is three
$('nights').innerHTML='<i></i>'.repeat(20);const off=[5,10,15].map(i=>$('nights').children[i]);

// samples: the one in the middle colours the room around it
const list=$('phones'),items=[...list.children],bgs=[...$('bgs').children],gbs=[...document.querySelectorAll('.gb')];let mid=-1;
const near=()=>{const c=list.scrollLeft+list.clientWidth/2,i=items.reduce((b,x,j)=>Math.abs(x.offsetLeft+x.offsetWidth/2-c)<Math.abs(items[b].offsetLeft+items[b].offsetWidth/2-c)?j:b,0);if(i===mid)return;mid=i;bgs.forEach((b,j)=>b.classList.toggle('on',j===i));gbs[0].disabled=!i;gbs[1].disabled=i===items.length-1};
const to=i=>{const x=items[Math.max(0,Math.min(items.length-1,i))];list.scrollTo({left:x.offsetLeft+x.offsetWidth/2-list.clientWidth/2,behavior:calm?'auto':'smooth'})};
list.addEventListener('scroll',near,{passive:true});addEventListener('resize',near);near();
gbs.forEach(b=>b.onclick=()=>to(mid+ +b.dataset.dir));
list.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();to(mid+d)}});

gsap.registerPlugin(ScrollTrigger);
if(calm){off.forEach(x=>x.style.setProperty('filter','brightness(.14)'))}
else{
  gsap.timeline({scrollTrigger:{trigger:'#nights',start:'top 55%'}}).to(off,{keyframes:{filter:['brightness(1)','brightness(.4)','brightness(.95)','brightness(.12)']},duration:.7,stagger:.55,ease:'none'});
}

// the visitor's own name becomes a site while they type; until then it shows a few made-up ones
const K={vila:['alismari/img/hero.jpg','Η βίλα  Παροχές  Κρατήσεις','Όλο το σπίτι δικό σας, με πισίνα','Δείτε ημερομηνίες',/βιλ|vil/],
 domatia:['elati/img/summer.jpg','Δωμάτια  Τιμές  Χάρτης','Ένα δωμάτιο με το ηλιοβασίλεμα μέσα','Βρείτε δωμάτιο',/δωματ|ενοικ|room|studio|στουντ/],
 xenonas:['elati/img/chalet.jpg','Ο ξενώνας  Δωμάτια  Γύρω μας','Ξύλο, τζάκι και η λίμνη μπροστά σας','Κλείστε διαμονή',/ξενων|πανσιον|hotel|ξενοδ|σαλε|chalet/],
 kafe:['dentro/img/pagkos.jpg','Κατάλογος  Το μαγαζί  Ώρες','Καφές από τις 7 το πρωί','Παραγγείλτε',/καφε|cafe|coffee|μπαρ/],
 fournos:['dentro/img/krouasan.jpg','Ψωμιά  Γλυκά  Ώρες','Το πρώτο ταψί βγαίνει στις 7','Δείτε τι έχει σήμερα',/φουρν|αρτο|ψωμ|bak|ζαχαρ/]};
const biz=$('biz'),site=$('site'),hero=$('top'),big=$('big'),pen=document.createElement('canvas').getContext('2d');let kind='vila',yours=false,chose=false;
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),
 LAT={α:'a',β:'v',γ:'g',δ:'d',ε:'e',ζ:'z',η:'i',θ:'th',ι:'i',κ:'k',λ:'l',μ:'m',ν:'n',ξ:'x',ο:'o',π:'p',ρ:'r',σ:'s',ς:'s',τ:'t',υ:'y',φ:'f',χ:'ch',ψ:'ps',ω:'o'},
 web=s=>plain(s).replace(/ου/g,'ou').replace(/([αε])υ(?=[θκξπσςτφχψ]|$)/g,'$1φ').replace(/([αε])υ/g,'$1β').replace(/μπ/g,'b').replace(/[α-ως]/g,c=>LAT[c]||'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'to-onoma-sas';
// the largest size at which the name fills its place, on one line or two
function fit(){const t=(biz.value.trim()||'Το όνομά σας').replace(/\s+/g,' '),y=getComputedStyle(big),box=site.querySelector('.pg'),w=box.clientWidth-52,h=box.clientHeight*(w<400?.33:.40);pen.font=`${y.fontWeight} 100px ${y.fontFamily}`;
 const wide=s=>pen.measureText(s).width/100,size=l=>Math.min(w/Math.max(...l.map(wide)),h/(l.length*1.02),230);let best=[t];const q=t.split(' ');for(let i=1;i<q.length;i++){const l=[q.slice(0,i).join(' '),q.slice(i).join(' ')];if(size(l)>size(best)*1.12)best=l}
 big.style.fontSize=Math.max(20,size(best)*.97)+'px';big.textContent=best.join('\n');$('logo').textContent=t;$('url').textContent=`www.${web(t)}.gr`;site.setAttribute('aria-label',`Παράδειγμα ιστοσελίδας για: ${t}`)}
function show(k){kind=k;const [src,menu,tag,b]=K[k];hero.dataset.k=site.dataset.k=k;let im=site.querySelector(`img[data-k=${k}]`);if(!im){im=new Image;im.alt='';im.dataset.k=k;im.src='deigmata/'+src;site.querySelector('.pg').prepend(im)}
 const on=()=>{if(kind===k)site.querySelectorAll('img').forEach(i=>i.classList.toggle('on',i===im))};im.complete?on():im.onload=on;$('menu').textContent=menu.replaceAll('  ','\u2003');$('tag').textContent=tag;$('sb').textContent=b;document.querySelectorAll('#kinds button').forEach(x=>{const is=x.dataset.k===k;x.setAttribute('aria-pressed',is);if(is)$('kinds').scrollTo({left:x.offsetLeft-$('kinds').offsetLeft-60,behavior:calm?'auto':'smooth'})});fit()}
const guess=()=>{const p=plain(biz.value),k=Object.keys(K).find(k=>K[k][4].test(p));if(k&&k!==kind&&!chose)show(k);else fit()};
const DEMO=[['vila','Βίλα Μελτέμι'],['kafe','Καφέ Ο Πλάτανος'],['domatia','Δωμάτια Ανατολή'],['fournos','Φούρνος Το Σιτάρι'],['xenonas','Ξενώνας Βελανιδιά']];let turn=0,timer,inView=true;
const later=(f,t)=>{clearTimeout(timer);timer=setTimeout(f,t)};
function type(){if(yours||calm||!inView||document.hidden)return;const v=biz.value,n=DEMO[(turn+1)%5];if(v&&!n[1].startsWith(v)){biz.value=v.slice(0,-1);fit();return later(type,34)}
 if(kind!==n[0])show(n[0]);if(v.length<n[1].length){biz.value=n[1].slice(0,v.length+1);fit();return later(type,85)}turn++;later(type,3200)}
biz.onfocus=()=>{if(yours!==true){yours=true;clearTimeout(timer);biz.value='';fit()}};biz.oninput=guess;biz.onkeydown=e=>{if(e.key==='Enter')biz.blur()};
$('kinds').onclick=e=>{const b=e.target.closest('button');if(!b)return;clearTimeout(timer);chose=true;if(yours!==true){yours='demo';biz.value=DEMO.find(d=>d[0]===b.dataset.k)[1]}show(b.dataset.k)};
const typed=()=>yours===true?biz.value.trim():'';
$('want').onclick=()=>{const n=typed();if(n)letter(`Ιστοσελίδα για: ${n}`,`Θα ήθελα ένα δείγμα για: ${n}.\n\nΒρίσκεται: \nΣύνδεσμος ή φωτογραφίες: `,`Το μήνυμα για «${n}» είναι έτοιμο. Πατήστε το email, ή πείτε το στο τηλέφωνο.`)};
show('vila');new ResizeObserver(fit).observe(site);document.fonts.ready.then(fit);later(type,3600);
new IntersectionObserver(([e])=>{const was=inView;inView=e.isIntersecting;if(inView&&!was&&!yours)later(type,1200)}).observe(hero);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!yours)later(type,1200)});

// a message ready to send, in the email link and in the form
function letter(subject,body,note){const m='Καλησπέρα σας. '+body;$('pick').hidden=false;$('pick').textContent=note;$('c-txt').value=m;$('c-biz').value=typed();if($('to'))$('to').href=`mailto:${ME.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(m)}`}

// choosing a package writes the message
document.querySelectorAll('.bells button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.bells button').forEach(o=>{o.classList.toggle('on',o===b);o.setAttribute('aria-pressed',o===b)});
  const p=b.dataset.p;letter('Ιστοσελίδα: '+p,`Με ενδιαφέρει: ${p}.\n\nΗ επιχείρησή μου λέγεται: ${typed()}\nΒρίσκεται: \nΣύνδεσμος ή φωτογραφίες: `,`Διαλέξατε: ${p}. Πείτε το στο τηλέφωνο ή πατήστε το email, το μήνυμα είναι έτοιμο.`);
  setTimeout(()=>$('mail').scrollIntoView({behavior:calm?'auto':'smooth'}),calm?0:350)});

// formspree.io takes the message and emails it
$('f').onsubmit=async e=>{e.preventDefault();const need=[$('c-name'),$('c-to')],to=$('c-to').value.trim(),say=t=>$('msg').textContent=t;
  need[0].setAttribute('aria-invalid',!need[0].value.trim());need[1].setAttribute('aria-invalid',!(/^\S+@\S+\.\S+$/.test(to)||to.replace(/\D/g,'').length>=10));
  const bad=need.find(i=>i.getAttribute('aria-invalid')==='true');if(bad){say('Συμπληρώστε το όνομά σας και ένα σωστό τηλέφωνο ή email.');return bad.focus()}
  $('send').disabled=true;say('Αποστολή…');
  try{const r=await fetch(ME.form,{method:'POST',headers:{Accept:'application/json'},body:new FormData($('f'))});if(!r.ok)throw 0;$('f').reset();say('Ευχαριστώ! Το μήνυμα στάλθηκε και θα σας απαντήσω σύντομα.')}
  catch{say('Δεν στάλθηκε. Δοκιμάστε ξανά σε λίγο.'+(ME.phone?' Ή καλέστε στο '+ME.phone+'.':''))}
  $('send').disabled=false};
}
