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

// the misted window: a finger draws a sun, a hand wipes the glass, and the visitor can wipe it too
{
  const cv=$('glass'),c=cv.getContext('2d'),W=cv.width,H=cv.height,seen=new Set,cols=20,rows=16,drops=[];let own=false,clear=false,running=false;
  const mist=new Image;mist.src='img/p/fog.jpg';
  // one soft-edged dab that takes the mist away
  const dab=(x,y,r)=>{const g=c.createRadialGradient(x,y,r*.55,x,y,r);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.globalCompositeOperation='destination-out';c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();
    if(r>30)for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)if(Math.hypot((i+.5)/cols*W-x,(j+.5)/rows*H-y)<r*.8)seen.add(i*rows+j)};
  const wipe=(a,b,r)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/(r*.25)));for(let i=1;i<=n;i++)dab(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,r);
    if(!calm&&drops.length<14&&Math.random()<d/260)drops.push({x:b[0]+(Math.random()-.5)*r,y:b[1]+r*.7,v:40+Math.random()*90,r:2.5+Math.random()*2.5,l:60+Math.random()*190});if(!running&&drops.length){running=true;last=performance.now();requestAnimationFrame(run)}
    const s=seen.size/(cols*rows);if(!clear)$('eve').style.opacity=1-Math.min(1,s*1.5);if(s>.62&&!clear){clear=true;$('eve').style.opacity=0;cv.style.opacity=0;cv.style.pointerEvents='none'}};
  // water runs down from what was wiped
  let last=0;function run(t){const dt=Math.min(.05,(t-last)/1000);last=t;for(let i=drops.length;i--;){const d=drops[i],s=d.v*dt*(.4+Math.random()*1.2);d.y+=s;d.l-=s;d.x+=(Math.random()-.5)*.7;dab(d.x,d.y,d.r);if(d.l<0||d.y>H)drops.splice(i,1)}running=drops.length>0&&!clear;if(running)requestAnimationFrame(run)}
  // the sun sits in the left pane
  const sx=163,sy=225,ring=Array.from({length:41},(_,i)=>{const a=-1.4+i/40*6.5,r=52+Math.sin(a*2)*3;return[sx+Math.cos(a)*r,sy+Math.sin(a)*r]}),sun=[ring,...Array.from({length:8},(_,i)=>{const a=-1.5+i*Math.PI/4,q=i%2?4:0;return[[sx+Math.cos(a)*(75+q),sy+Math.sin(a)*(75+q)],[sx+Math.cos(a)*(104-q),sy+Math.sin(a)*(106+q)]]})];
  const hand=[[[60,150],[420,95],[830,140],[860,240],[430,235],[70,275],[60,390],[430,350],[850,365],[860,480],[440,480],[90,520],[120,620],[480,600],[850,600]]];
  const along=(path,q)=>{const L=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1]));let d=q*L.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){if(d<=L[i]||i===L.length-1){const k=Math.min(1,d/L[i]);return[path[i][0]+(path[i+1][0]-path[i][0])*k,path[i][1]+(path[i+1][1]-path[i][1])*k]}d-=L[i]}};
  const draw=(tl,path,r,dur,at)=>{const o={q:0};let p=path[0];tl.to(o,{q:1,duration:dur,ease:'sine.inOut',onUpdate(){const n=along(path,o.q);wipe(p,n,r);p=n}},at)};
  mist.decode().then(()=>{c.drawImage(mist,0,0,W,H);
    if(calm){sun.forEach(p=>p.slice(1).forEach((b,i)=>wipe(p[i],b,13)));}
    else{const tl=gsap.timeline({delay:.9,onUpdate(){if(own)tl.kill()}});draw(tl,sun[0],13,1.3);sun.slice(1).forEach(p=>draw(tl,p,12,.17,'>.07'));tl.add(()=>$('wipe').classList.add('on'));tl.add(()=>$('wipe').classList.remove('on'),'>4');draw(tl,hand[0],78,3.4,'>.2')}
    let p=null;const at=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)/b.width*W,(e.clientY-b.top)/b.height*H]};
    cv.addEventListener('pointerdown',e=>{p=at(e);cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{const n=at(e);if(e.pointerType==='mouse'||e.buttons){if(p){own=true;$('wipe').classList.remove('on');wipe(p,n,52)}p=n}});
    for(const n of ['pointerup','pointercancel','pointerleave'])cv.addEventListener(n,()=>p=null);
  }).catch(()=>{$('eve').style.opacity=0});
}

// choosing a package writes the message
document.querySelectorAll('.bells button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.bells button').forEach(o=>{o.classList.toggle('on',o===b);o.setAttribute('aria-pressed',o===b)});
  const p=b.dataset.p,m=`Καλησπέρα σας. Με ενδιαφέρει: ${p}.\n\nΗ επιχείρησή μου λέγεται: \nΒρίσκεται: \nΣύνδεσμος ή φωτογραφίες: `;
  $('pick').hidden=false;$('pick').textContent=`Διαλέξατε: ${p}. Πείτε το στο τηλέφωνο ή πατήστε το email, το μήνυμα είναι έτοιμο.`;$('c-txt').value=m;
  if($('to'))$('to').href=`mailto:${ME.email}?subject=${encodeURIComponent('Ιστοσελίδα: '+p)}&body=${encodeURIComponent(m)}`;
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
