// The walk past the houses, the days on the stairs and the request
{const $=s=>document.querySelector(s);
/* each house rises over the one before it, step by step */
if(window.gsap&&window.Lenis&&!matchMedia('(prefers-reduced-motion:reduce)').matches){gsap.registerPlugin(ScrollTrigger);document.documentElement.classList.add('go');
 const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.walk',start:'top top',end:'bottom bottom',scrub:.4}});let old='.base .z';
 document.querySelectorAll('.lay:not(.base)').forEach(l=>{const im=l.querySelector('img'),cut=document.createElement('span'),words=l.querySelector('div');cut.className='cut';cut.setAttribute('role','img');cut.setAttribute('aria-label',im.alt);im.alt='';
  for(let k=0;k<9;k++){const s=document.createElement('i');s.style.setProperty('--k',k);s.append(im.cloneNode());cut.append(s)}im.replaceWith(cut);
  tl.to(old,{autoAlpha:0,duration:.35},'+=.45').fromTo(cut.children,{yPercent:101},{yPercent:0,duration:.8,ease:'sine.out',stagger:{each:.06,from:'end'}},'<').fromTo(words,{autoAlpha:0},{autoAlpha:1,duration:.4},'-=.35').fromTo(words.children,{y:36},{y:0,duration:.5,ease:'sine.out',stagger:.04},'<');old=words});
 tl.to({},{duration:.6});gsap.from('.hero div',{y:40,autoAlpha:0,duration:1,ease:'power3.out'});
 const len=new Lenis({lerp:.11});len.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>len.raf(t*1000));gsap.ticker.lagSmoothing(0);
 /* a near section is scrolled to, a far one fades in instead of racing past everything */
 document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.hash);if(!t)return;e.preventDefault();
  if(!document.startViewTransition||Math.abs(t.getBoundingClientRect().top)<innerHeight*1.6)return len.scrollTo(t,{duration:1.1});
  document.startViewTransition(()=>{len.scrollTo(t,{immediate:true,force:true});ScrollTrigger.update();tl.scrollTrigger.getTween()?.progress(1)})}))}
if(window.ScrollTrigger)ScrollTrigger.create({trigger:'.book',start:'top 90',end:'max',toggleClass:{targets:'.nav',className:'solid'}});

const H=[{n:'Της μπουκαμβίλιας',p:140,g:2},{n:'Της αυλής',p:190,g:4},{n:'Της καμπάνας',p:160,g:3},{n:'Του δειλινού',p:240,g:2}];
const MON=['Ιανουαρίου','Φεβρουαρίου','Μαρτίου','Απριλίου','Μαΐου','Ιουνίου','Ιουλίου','Αυγούστου','Σεπτεμβρίου','Οκτωβρίου','Νοεμβρίου'],MONN=['','','','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος'],WD=['Κυριακή','Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή','Σάββατο'];
const now=new Date,months=[];for(let y=now.getFullYear();months.length<7;y++)for(let m=3;m<10&&months.length<7;m++)if(y>now.getFullYear()||m>=now.getMonth())months.push([y,m]);
const st={h:0,m:0,a:0,b:0,g:2,past:0};let booked,len;
/* days that are taken: made up, but the same every time */
function load(){const[y,m]=months[st.m];len=new Date(y,m+1,0).getDate();booked=new Set;let s=(y*13+m*7+st.h*31+5)*48271%2147483647;const r=()=>(s=s*48271%2147483647)/2147483647;for(let d=2+(r()*5|0);d<=len;){const k=1+(r()*3|0);for(let i=0;i<k&&d<=len;i++)booked.add(d++);d+=3+(r()*6|0)}st.past=y===now.getFullYear()&&m===now.getMonth()?now.getDate():0}
const wd=n=>new Date(months[st.m][0],months[st.m][1],n).getDay(),price=n=>H[st.h].p+(wd(n)>4?20:0)+([6,7].includes(months[st.m][1])?25:0),date=n=>n>len?`1 ${MON[months[st.m][1]+1]}`:`${n} ${MON[months[st.m][1]]}`;
const on=(n,w='στις')=>/^1 /.test(date(n))?(w==='στις'?'την':w+' την')+date(n).replace(/^1/,' 1η'):(w==='στις'?w:w+' τις')+' '+date(n),cap=t=>t[0].toUpperCase()+t.slice(1);
const free=n=>n>st.past&&n<=len&&!booked.has(n),clear=(a,b)=>{for(let n=a;n<b;n++)if(!free(n))return false;return true},span=(a,b)=>{let s=0;for(let n=a;n<b;n++)s+=price(n);return s};

/* the same file the walk has already loaded */
const photo=()=>`img/spiti-${st.h}${innerWidth>860?'-4k':''}.webp`;
const C=$('#cols'),B=[null],M3=['','','','Απρ','Μάι','Ιουν','Ιουλ','Αυγ','Σεπ','Οκτ','Νοε'];for(let n=1;n<33;n++){const b=document.createElement('button');b.type='button';b.dataset.n=n;b.style.setProperty('--i',n-1);b.innerHTML='<span></span><i></i>';C.append(b);B.push(b)}
H.forEach((h,i)=>{const b=document.createElement('button');b.type='button';b.textContent=h.n;b.onclick=()=>i!==st.h&&swap(()=>pick(i));$('#chips').append(b)});
document.querySelectorAll('[data-h]').forEach(a=>a.onclick=()=>pick(+a.dataset.h));
/* the stairs go down, change, and come up again one by one */
let wait,next;function swap(f){next?.();next=f;clearTimeout(wait);C.classList.add('slow','out');wait=setTimeout(()=>{next();next=null;C.classList.remove('out');wait=setTimeout(()=>C.classList.remove('slow'),1000)},440)}
function pick(i){st.h=i;st.g=Math.min(st.g,H[i].g);load();if(st.a&&!free(st.a))st.a=st.b=0;if(st.b&&!clear(st.a,st.b))st.b=0;paint()}
/* new words fade in */
function put(e,h){if(e.innerHTML===h)return;e.innerHTML=h;e.animate({opacity:[0,1]},{duration:380,easing:'ease-out'})}
function paint(t){const h=H[st.h],[y,m]=months[st.m];[...$('#chips').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===st.h));put($('#mon'),`${MONN[m]} ${y}`);$('#mp').disabled=!st.m;$('#mn').disabled=st.m===months.length-1;put($('#gn'),st.g===1?'1 άτομο':st.g+' άτομα');$('#gm').disabled=st.g<2;$('#gp').disabled=st.g>=h.g;
 C.style.setProperty('--n',len+1);C.style.setProperty('--b',[11,4,9,8][st.h]);C.style.setProperty('--ph',`url(${photo()})`);C.classList.toggle('has',!!st.a);
 for(let n=1;n<33;n++){const b=B[n],top=n===len+1,f=free(n),end=!f&&st.a&&!st.b&&n>st.a&&clear(st.a,n),sel=st.a&&n>=st.a&&n<=(st.b||st.a);b.hidden=n>len+1;if(b.hidden)continue;
  b.firstChild.innerHTML=`${top?M3[m+1]:WD[wd(n)].slice(0,3)}<b>${top?1:n}</b>${f?price(n)+'€':'&nbsp;'}`;b.className=sel?'in':f?'':end||top?'no end':'no';b.setAttribute('aria-disabled',!(f||end||top));b.setAttribute('aria-pressed',!!sel);b.setAttribute('aria-label',top?`${date(n)}, μόνο για αναχώρηση`:`${WD[wd(n)]} ${date(n)}, ${n<=st.past?'πέρασε':f?price(n)+' € η νύχτα':'κλεισμένη'}`)}
 $('#go').disabled=!st.b;const q=st.b-st.a;put($('#say'),t||(st.b?`<b>${q===1?'1 νύχτα':q+' νύχτες'}, ${span(st.a,st.b)} € όλα μαζί</b>Φτάνετε ${on(st.a)} και φεύγετε ${on(st.b)}.`:st.a?`<b>Φτάνετε ${on(st.a)}</b>Πατήστε τώρα το σκαλί που φεύγετε.`:`<b>Πατήστε το σκαλί που φτάνετε</b>Τα άδεια σκαλιά είναι κλεισμένα. Παρασκευή και Σάββατο έχουν 20 € παραπάνω.`))}
function shake(n){const c=B[n]?.classList;if(c){c.remove('shake');void B[n].offsetWidth;c.add('shake')}}
function tap(n){if(st.a&&!st.b&&n>st.a){if(clear(st.a,n)){st.b=n;return paint()}let c=st.a;while(free(c))c++;paint(`<b>${cap(on(c))} είναι κλεισμένο</b>Φύγετε ως τότε ή δείτε άλλο σπίτι.`);return shake(c)}
 if(!free(n)){paint(n>len?'<b>Αυτό είναι μόνο για αναχώρηση</b>Πατήστε πρώτα το σκαλί που φτάνετε.':n<=st.past?'<b>Αυτή η μέρα πέρασε</b>Διαλέξτε πιο ψηλά σκαλί.':`<b>${cap(on(n))} είναι κλεισμένο</b>Διαλέξτε ένα σκαλί με φωτογραφία.`);return shake(n)}
 st.a=n;st.b=0;paint()}
C.onclick=e=>{const b=e.target.closest('button');if(b)tap(+b.dataset.n)};
const turn=d=>()=>{if(!months[st.m+d])return;swap(()=>{st.m+=d;st.a=st.b=0;load();paint()})};$('#mp').onclick=turn(-1);$('#mn').onclick=turn(1);$('#gm').onclick=()=>{st.g--;paint()};$('#gp').onclick=()=>{st.g++;paint()};

/* the request: a postcard of the stay and a message */
const pic=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
async function card(){const w=1200,h=800,c=document.createElement('canvas'),x=c.getContext('2d'),q=st.b-st.a,[im,ct]=await Promise.all([pic(photo()),pic('lamda.svg')]);c.width=w;c.height=h;x.fillStyle='#fff';x.fillRect(0,0,w,h);const k=720/im.height;x.save();x.beginPath();x.rect(40,40,740,720);x.clip();x.drawImage(im,40-(im.width*k-740)*[.85,.7,1,.5][st.h],40,im.width*k,720);x.restore();
 x.strokeStyle='#0b2c4a';x.lineWidth=3;x.setLineDash([9,7]);x.strokeRect(930,44,222,196);const s=74/ct.width;x.drawImage(ct,1041-ct.width*s/2,142-ct.height*s/2,ct.width*s,ct.height*s);x.fillStyle='#0b2c4a';x.font='92px Didot,serif';x.fillText(String(q),826,392);const o=x.measureText(String(q)).width;x.font='46px Didot,serif';x.fillText(q===1?'σκαλί':'σκαλιά',840+o,392);x.font='400 29px Sofia,sans-serif';[`Το σπίτι ${H[st.h].n.replace(/^./,a=>a.toLowerCase())}`,date(st.a),on(st.b,'ως')].forEach((t,i)=>{x.fillText(t,828,462+i*58,332);x.fillRect(828,478+i*58,332,1.5)});x.font='34px Didot,serif';x.fillText('31 σκαλιά, Οία',828,748,332);return c.toDataURL('image/png')}
$('#go').onclick=async()=>{const q=st.b-st.a;$('#pc').src=await card();$('#msg').textContent=`Καλησπέρα! Θα ήθελα το σπίτι «${H[st.h].n}», ${on(st.a,'από')} ${on(st.b,'ως')} ${months[st.m][0]}, ${q===1?'1 νύχτα':q+' νύχτες'}, για ${st.g===1?'1 άτομο':st.g+' άτομα'}. Είδα τιμή ${span(st.a,st.b)} €. Είναι ελεύθερο;`;$('#dlg').showModal();$('#dlg').scrollTop=0};
$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText($('#msg').textContent);$('#note').textContent='Αντιγράφηκε. Η σελίδα είναι δείγμα, οπότε εδώ σταματάει.'}catch{getSelection().selectAllChildren($('#msg'));$('#note').textContent='Το μήνυμα είναι επιλεγμένο. Αντιγράψτε το με το πληκτρολόγιο.'}};
$('#dl').onclick=()=>{const a=document.createElement('a');a.href=$('#pc').src;a.download='31-skalia.png';a.click()};$('#cl').onclick=()=>$('#dlg').close();
load();paint()}
