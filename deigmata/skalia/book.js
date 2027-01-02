// The page around the staircase: what the camera looks at, the days, the request
{const $=s=>document.querySelector(s),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const H=[{n:'Της θάλασσας',p:85,g:2},{n:'Της μπουκαμβίλιας',p:95,g:3},{n:'Της γάτας',p:120,g:4},{n:'Του ουρανού',p:150,g:2}].map((h,i)=>({...h,...SKALA.HOUSE[i]}));
const MON=['Ιανουαρίου','Φεβρουαρίου','Μαρτίου','Απριλίου','Μαΐου','Ιουνίου','Ιουλίου','Αυγούστου','Σεπτεμβρίου','Οκτωβρίου','Νοεμβρίου'],MONN=['','','','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος'],WD=['Κυ','Δε','Τρ','Τε','Πε','Πα','Σα'],WDF=['Κυριακή','Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή','Σάββατο'];
const now=new Date,months=[];for(let y=now.getFullYear();months.length<7;y++)for(let m=3;m<10&&months.length<7;m++)if(y>now.getFullYear()||m>=now.getMonth())months.push([y,m]);
const st={h:0,m:0,a:0,b:0,g:2,hov:0};let booked,len;
/* days that are taken: made up, but the same every time */
function load(){const[y,m]=months[st.m];len=new Date(y,m+1,0).getDate();booked=new Set;let s=(y*13+m*7+st.h*31+5)*48271%2147483647;const r=()=>(s=s*48271%2147483647)/2147483647;for(let d=2+(r()*5|0);d<=len;){const k=1+(r()*3|0);for(let i=0;i<k&&d<=len;i++)booked.add(d++);d+=3+(r()*6|0)}
 if(y===now.getFullYear()&&m===now.getMonth())st.past=now.getDate();else st.past=0}
const wd=n=>new Date(months[st.m][0],months[st.m][1],n).getDay(),price=n=>H[st.h].p+(wd(n)>4?20:0)+([6,7].includes(months[st.m][1])?25:0),date=n=>n>len?`1 ${MON[months[st.m][1]+1]}`:`${n} ${MON[months[st.m][1]]}`;
const on=(n,w='στις')=>/^1 /.test(date(n))?(w==='στις'?'την':w+' την')+date(n).replace(/^1/,' 1η'):(w==='στις'?w:w+' τις')+' '+date(n),cap=t=>t[0].toUpperCase()+t.slice(1);
const free=n=>n>st.past&&n<=len&&!booked.has(n),span=(a,b)=>{let s=0;for(let n=a;n<b;n++)s+=price(n);return s};

const days=$('#days');for(let n=1;n<33;n++){const b=document.createElement('button');b.type='button';b.dataset.n=n;days.append(b)}const B=[null,...days.children];
H.forEach((h,i)=>{const b=document.createElement('button');b.type='button';b.textContent=h.n;b.onclick=()=>pick(i);$('#chips').append(b)});
document.querySelectorAll('[data-h]').forEach(s=>{const i=+s.dataset.h;s.style.setProperty('--h',H[i].c);s.querySelector('button').onclick=()=>{pick(i);$('#imeres').scrollIntoView({behavior:RM?'auto':'smooth'})}});

function pick(i){st.h=i;if(st.g>H[i].g)st.g=H[i].g;load();let n=st.a;if(n&&!free(n))st.a=st.b=0;for(;st.b&&n<st.b;n++)if(!free(n))st.b=0;paint()}
function say(t){$('#say').innerHTML=t}
function paint(t){const h=H[st.h],[y,m]=months[st.m],chip=$('#chips').children[st.h];$('#chips').scrollLeft=chip.offsetLeft-$('#chips').offsetLeft-60;document.documentElement.style.setProperty('--h',h.c);[...$('#chips').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===st.h));$('#mon').innerHTML=`${MONN[m]}<i> ${y}</i>`;$('#mp').disabled=!st.m;$('#mn').disabled=st.m===months.length-1;$('#gn').textContent=st.g;$('#gm').disabled=st.g<2;$('#gp').disabled=st.g>=h.g;
 for(let n=1;n<33;n++){const b=B[n],top=n===len+1;b.hidden=n>len+1;if(b.hidden)continue;const f=free(n),end=!f&&st.a&&!st.b&&n>st.a&&clear(st.a,n);b.innerHTML=top?`1<small>${MON[m+1].slice(0,MON[m+1].startsWith('Ιου')?4:3)}</small>`:`${n}<small>${WD[wd(n)]}</small>`;b.setAttribute('aria-disabled',!(f||end||top));b.setAttribute('aria-pressed',!!st.a&&(n===st.a||n===st.b));b.setAttribute('aria-label',top?`${date(n)}, μόνο για αναχώρηση`:`${WDF[wd(n)]} ${date(n)}, ${n<=st.past?'πέρασε':f?price(n)+' € η νύχτα':'κλεισμένη'}`);b.classList.toggle('pick',!!st.a&&n>=st.a&&n<=(st.b||st.a))}
 $('#go').disabled=!st.b;
 if(t)say(t);else if(st.b){const k=st.b-st.a;say(`<b>${k===1?'1 νύχτα':k+' νύχτες'}, ${span(st.a,st.b)} €</b>Ανεβαίνετε ${on(st.a)} και κατεβαίνετε ${on(st.b)}.`)}else if(st.a)say(`<b>Φτάνετε ${on(st.a)}</b>Πατήστε τώρα το σκαλί που φεύγετε.`);else say(`<b>Πατήστε το σκαλί που φτάνετε</b>Από ${h.p} € τη νύχτα, για ${h.g} άτομα το πολύ. Όπου κοιμάται γάτα, είναι κλεισμένο.`);
 scene()}
const clear=(a,b)=>{for(let n=a;n<b;n++)if(!free(n))return false;return true};
function tap(n){if(stage<2.5){$('#imeres').scrollIntoView({behavior:RM?'auto':'smooth'});st.a=st.b=0}
 if(st.a&&!st.b&&n>st.a){if(clear(st.a,n)){st.b=n;walk(st.a,n);return paint()}let c=st.a;while(free(c))c++;jump(c);return paint(`<b>Στη μέση κοιμάται γάτα</b>${cap(on(c))} είναι κλεισμένο. Φύγετε ως τότε ή δείτε άλλο σπίτι.`)}
 if(!free(n)){jump(n);return paint(n>len?'<b>Αυτό είναι μόνο για αναχώρηση</b>Πατήστε πρώτα το σκαλί που φτάνετε.':n<=st.past?'<b>Αυτή η μέρα πέρασε</b>Διαλέξτε πιο ψηλά σκαλί.':`<b>Σσσ, κοιμάται</b>${cap(on(n))} είναι κλεισμένο. Διαλέξτε σκαλί χωρίς γάτα.`)}
 st.a=n;st.b=0;walk(n,n);paint()}
days.addEventListener('click',e=>{const b=e.target.closest('button');if(b)tap(+b.dataset.n)});
days.addEventListener('pointerover',e=>{const b=e.target.closest('button');st.hov=b&&e.pointerType==='mouse'?+b.dataset.n:0;scene()});days.addEventListener('pointerleave',()=>{st.hov=0;scene()});
$('#mp').onclick=()=>{st.m--;st.a=st.b=0;load();paint()};$('#mn').onclick=()=>{st.m++;st.a=st.b=0;load();paint()};$('#gm').onclick=()=>{st.g--;paint()};$('#gp').onclick=()=>{st.g++;paint()};

/* ---- the scene ---- */
const S={hour:10,lift:[0,0,0,0],cats:[],men:[],color:[1,.77,.18],paint:new Float32Array(33),week:new Float32Array(33)},want=new Float32Array(33);let stage=0,cam=null,yo=0,drag=null,raf=0,last=0,colour=S.color,trip={a:1,b:1,d:1};
const spots=[];for(let n=1;n<32;n++){const[x,y,z]=SKALA.at(n);spots[n]={n,x:x+.03,y,z:z-.5,s:0,k:n*7%3,r:(n*37%10-5)/9+(n%2?0:Math.PI),j:0}}
if(SKALA.ok)S.cats=[...spots.slice(1),{x:10.45-12.3+.55,y:16*.28+.36,z:-3.25+.68,s:1.25,k:0,r:-.3}];
function scene(){if(!SKALA.ok)return;colour=SKALA.hex(H[st.h].c);for(let n=1;n<32;n++){const we=n<=len&&wd(n)>4,hov=st.a&&!st.b&&st.hov>st.a&&n>=st.a&&n<=st.hov&&clear(st.a,st.hov);want[n]=n>len||n<=st.past?-1:st.a&&n>=st.a&&n<=(st.b||st.a)?1:hov?.5:st.hov===n&&free(n)?.5:0;spots[n].w=n<=len&&n>st.past&&booked.has(n)?1:0;S.week[n]=we?1:0}kick()}
function jump(n){if(spots[n])spots[n].j=1;kick()}
function walk(a,b){trip={a,b,d:a};if(RM)trip.d=b;kick()}
// each part of the page has its view: centre, how many units must fit, angle, hour
const mob=()=>innerWidth<=860;
const ALL={t:[4.3,4.6,-3.8],w:17.6,h:18,yaw:.36,pitch:.6},VIEW=()=>{const m=mob(),hv=(i,yaw,hour)=>{const h=H[i];return{t:[h.x,h.y+(m?1.9:1.7),h.z],w:m?6.4:7.4,h:m?6.3:7.6,yaw,pitch:.66,hour}};return[{...ALL,hour:10,...(m?{w:15.2,h:15}:{})},hv(0,.5,11.5),hv(1,.55,14.5),hv(2,.45,17),hv(3,.6,19.5),{...ALL,t:m?[4.1,4.8,-3.3]:ALL.t,w:m?9.9:15.4,h:m?12.2:16.4,yaw:m?.14:.26,pitch:m?.72:.7,hour:34},{t:[4.4,6.6,-5],w:m?15.5:17,h:m?17:15,yaw:-.3,pitch:.42,hour:46}]};
const secs=[...document.querySelectorAll('main>.st')];
// where on the screen the scene may stand: right of the text, or above the card on a phone
function room(i){const w=innerWidth,h=innerHeight;if(!mob())return[w*.4,60,w*.6,h-76];const c=secs[i].querySelector('.card');const up=i===5?6:62;if(c)return[0,up,w,Math.max(200,h-c.offsetHeight-up-16)];const top=secs[i].querySelector(i?'h2':'.lead'),r=top.getBoundingClientRect(),y=i?0:r.bottom+scrollY;return i?[0,56,w,Math.max(200,r.top-secs[i].getBoundingClientRect().top+(h-secs[i].offsetHeight)/2-56)]:[0,y,w,h-y-90]}
function target(){const mid=scrollY+innerHeight/2,C=secs.map(s=>s.offsetTop+s.offsetHeight/2);let i=0;while(i<C.length-2&&mid>C[i+1])i++;let t=Math.max(0,Math.min(1,(mid-C[i])/(C[i+1]-C[i])));t=Math.max(0,Math.min(1,(t-.2)/.6));if(RM)t=Math.round(t);t=t*t*(3-2*t);
 const v=VIEW(),f=j=>{const q=v[j],[x,y,w,h]=room(j);return{t:q.t,z:Math.min(w/q.w,h/q.h),yaw:q.yaw,pitch:q.pitch,px:x+w/2,py:y+h/2,hour:q.hour}},a=f(i),b=f(i+1),m=(p,q)=>p+(q-p)*t;return{stage:i+t,t:a.t.map((p,k)=>m(p,b.t[k])),z:m(a.z,b.z),yaw:m(a.yaw,b.yaw),pitch:m(a.pitch,b.pitch),px:m(a.px,b.px),py:m(a.py,b.py),hour:m(a.hour,b.hour)}}
let vw=0,vh=0,dpr=1;function size(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);SKALA.cv.width=Math.round(vw*dpr);SKALA.cv.height=Math.round(vh*dpr);if(cam)Object.assign(cam,target());kick()}
function kick(){if(SKALA.ok&&!raf)raf=requestAnimationFrame(frame)}
function men(){const n=st.g;S.men=[];for(let i=0;i<n;i++){const d=Math.max(1,trip.d-i*.62),p=SKALA.way(d),q=SKALA.way(d+.05),same=Math.hypot(q[0]-p[0],q[2]-p[2])<.01;S.men.push({x:p[0]+(i>1?-.1:0),y:p[1],z:p[2]+(i%2?.12:-.3),r:same?0:Math.atan2(-(q[2]-p[2]),q[0]-p[0])*.5})}if(trip.d<=1)S.men.forEach((m,i)=>{m.x-=i*.55+(st.a?0:.75);m.y=i||!st.a?.14:m.y})}
function frame(t){raf=0;const dt=Math.min(.05,(t-last)/1000||.016);last=t;const g=target(),e=RM?1:1-Math.exp(-dt*9);let busy=false;const go=(o,k,v,s=e,tol=.002)=>{if(Math.abs(v-o[k])>tol){o[k]+=(v-o[k])*s;busy=true}else o[k]=v};
 if(!cam){cam=g;S.hour=g.hour;S.paint.set(want)}else{for(const k of['z','px','py'])go(cam,k,g[k],e,.05);for(const k of['yaw','pitch','stage'])go(cam,k,g[k],e,.0004);for(let i=0;i<3;i++)go(cam.t,i,g.t[i]);go(S,'hour',g.hour,e,.005)}
 stage=cam.stage;if(!drag&&yo){yo*=1-(RM?1:1-Math.exp(-dt*6));if(Math.abs(yo)<.0005)yo=0;busy=true}
 for(let i=0;i<4;i++){const c=Math.max(0,Math.min(1,1.35-Math.abs(stage-i-1)*2.6));S.lift[i]=c*c*(3-2*c)}
 for(let n=1;n<32;n++){go(S.paint,n,want[n],e);const c=spots[n];go(c,'s',c.w||0,e);if(c.j){c.j=Math.max(0,c.j-dt*2.2);busy=true}c.y=SKALA.at(n)[1]+Math.sin(c.j*Math.PI)*.35}
 for(let i=0;i<3;i++)go(S.color,i,colour[i],e);
 if(trip.d<trip.b){trip.d=Math.min(trip.b,trip.d+dt*(stage<1?2.1:3.4));busy=true}men();
 const view={...cam,yaw:cam.yaw+yo};const k=SKALA.draw(vw,vh,view,S);
 const on=stage<.3||Math.abs(stage-5)<.3;days.classList.toggle('on',on);document.body.classList.toggle('booking',Math.abs(stage-5)<.3);if(on){const w=view.z*Math.cos(view.yaw),h=view.z*1.12*Math.sin(view.pitch)+view.z*.1;days.style.fontSize=Math.max(11,Math.min(20,view.z*.4))+'px';for(let n=1;n<33;n++){if(B[n].hidden)continue;const[x,y]=SKALA.project(n>len?[SKALA.at(32)[0],32*.28,SKALA.at(32)[2]]:SKALA.at(n).map((v,i)=>i===2?v+.24:v),view),s=B[n].style;s.width=w+'px';s.height=h+'px';s.transform=`translate(${(x-w/2).toFixed(1)}px,${(y-h/2).toFixed(1)}px)`}}
 if(busy)kick()}
/* turn the hill with the hand; it comes back by itself */
if(SKALA.ok){const c=SKALA.cv;let turned=false;addEventListener('pointerdown',e=>{turned=false;if(e.target===c||days.contains(e.target))drag={x:e.clientX-yo*260,from:e.clientX}});addEventListener('pointermove',e=>{if(!drag||!turned&&Math.abs(e.clientX-drag.from)<8)return;turned=true;yo=Math.max(-.75,Math.min(.75,(e.clientX-drag.x)/260));kick()});for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{drag=null;kick()});days.addEventListener('click',e=>{if(turned&&e.detail)e.stopPropagation()},true);addEventListener('scroll',kick,{passive:true});addEventListener('resize',size);c.addEventListener('webglcontextlost',()=>location.reload(),{once:true})}else document.documentElement.classList.add('flat');

/* the request: a postcard of the stay and a message */
function card(){const w=1200,h=800,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#1c56e8';x.fillRect(0,0,w,h);if(SKALA.ok){const cw=SKALA.cv.width,ch=SKALA.cv.height;SKALA.cv.width=w;SKALA.cv.height=h;SKALA.draw(w,h,{...ALL,z:h/18.6,px:810,py:424},{...S,hour:10,paint:S.paint.map((v,i)=>want[i])});x.drawImage(SKALA.cv,0,0);SKALA.cv.width=cw;SKALA.cv.height=ch;kick()}
 x.fillStyle='#fff';x.font="500 92px Geologica,sans-serif";x.letterSpacing='-4px';const k=st.b-st.a;x.fillText(String(k),52,128);const o=x.measureText(String(k)).width;x.font="500 46px Geologica,sans-serif";x.letterSpacing='-1px';x.fillText(k===1?'σκαλί':'σκαλιά',66+o,128);x.font="400 30px Geologica,sans-serif";x.letterSpacing='0px';[H[st.h].n,`${date(st.a)}`,on(st.b,'ως')].forEach((t,i)=>x.fillText(t,54,190+i*42));x.fillText('31 σκαλιά, Άνω Σύρος',54,h-52);return c.toDataURL('image/png')}
$('#go').onclick=()=>{const k=st.b-st.a;$('#pc').src=card();$('#msg').textContent=`Καλησπέρα! Θα ήθελα το σπίτι «${H[st.h].n}», ${on(st.a,'από')} ${on(st.b,'ως')} ${months[st.m][0]}, ${k===1?'1 νύχτα':k+' νύχτες'}, για ${st.g===1?'1 άτομο':st.g+' άτομα'}. Είδα τιμή ${span(st.a,st.b)} €. Είναι ελεύθερο;`;$('#dlg').showModal()};
$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText($('#msg').textContent);$('#note').textContent='Αντιγράφηκε. Η σελίδα είναι δείγμα, οπότε εδώ σταματάει.'}catch{getSelection().selectAllChildren($('#msg'));$('#note').textContent='Το μήνυμα είναι επιλεγμένο. Αντιγράψτε το με το πληκτρολόγιο.'}};
$('#dl').onclick=()=>{const a=document.createElement('a');a.href=$('#pc').src;a.download='31-skalia.png';a.click()};$('#cl').onclick=()=>$('#dlg').close();

load();if(SKALA.ok)size();paint();if(!RM&&scrollY<80)setTimeout(()=>{if(!st.a)walk(1,32)},700)}
