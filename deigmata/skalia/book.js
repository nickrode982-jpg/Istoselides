// The days, the cats on them and the request
{const $=s=>document.querySelector(s);
const H=[{n:'Της θάλασσας',p:85,g:2},{n:'Της μπουκαμβίλιας',p:95,g:3},{n:'Της γάτας',p:120,g:4},{n:'Του ουρανού',p:150,g:2}];
// where the eight risers are in each painting, from the lowest up, in hundredths of its height: [top, bottom]; then its left and right edge below and above
const FLIGHT=[{s:[[90.9,97.7],[76.3,85.9],[63.4,72.1],[52.5,60.2],[41.7,49.2],[32.2,39.3],[23.8,30.2],[16.4,22.4]],l:[0,13.6],r:[100,86.5]},
 {s:[[89.3,97.4],[76.0,84.6],[63.8,72.1],[52.9,60.4],[42.2,49.9],[33.1,40.2],[24.6,31.1],[16.5,23.2]],l:[0,10.2],r:[100,90]},
 {s:[[87.1,96.1],[75.0,83.3],[63.5,71.5],[53.8,61.1],[44.4,51.3],[36.1,42.7],[28.1,34.6],[20.8,26.7]],l:[0,10.4],r:[100,90.4]},
 {s:[[87.5,97.0],[76.6,85.2],[65.9,74.0],[56.0,63.8],[46.1,53.8],[37.5,44.7],[29.2,36.1],[21.9,28.3]],l:[0,9],r:[100,90.4]}];
const MON=['Ιανουαρίου','Φεβρουαρίου','Μαρτίου','Απριλίου','Μαΐου','Ιουνίου','Ιουλίου','Αυγούστου','Σεπτεμβρίου','Οκτωβρίου','Νοεμβρίου'],MONN=['','','','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος'],WD=['Κυριακή','Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή','Σάββατο'];
const now=new Date,months=[];for(let y=now.getFullYear();months.length<7;y++)for(let m=3;m<10&&months.length<7;m++)if(y>now.getFullYear()||m>=now.getMonth())months.push([y,m]);
const st={h:0,m:0,a:0,b:0,g:2,past:0};let booked,len;
/* days that are taken: made up, but the same every time */
function load(){const[y,m]=months[st.m];len=new Date(y,m+1,0).getDate();booked=new Set;let s=(y*13+m*7+st.h*31+5)*48271%2147483647;const r=()=>(s=s*48271%2147483647)/2147483647;for(let d=2+(r()*5|0);d<=len;){const k=1+(r()*3|0);for(let i=0;i<k&&d<=len;i++)booked.add(d++);d+=3+(r()*6|0)}st.past=y===now.getFullYear()&&m===now.getMonth()?now.getDate():0}
const wd=n=>new Date(months[st.m][0],months[st.m][1],n).getDay(),price=n=>H[st.h].p+(wd(n)>4?20:0)+([6,7].includes(months[st.m][1])?25:0),date=n=>n>len?`1 ${MON[months[st.m][1]+1]}`:`${n} ${MON[months[st.m][1]]}`;
const on=(n,w='στις')=>/^1 /.test(date(n))?(w==='στις'?'την':w+' την')+date(n).replace(/^1/,' 1η'):(w==='στις'?w:w+' τις')+' '+date(n),cap=t=>t[0].toUpperCase()+t.slice(1);
const free=n=>n>st.past&&n<=len&&!booked.has(n),clear=(a,b)=>{for(let n=a;n<b;n++)if(!free(n))return false;return true},span=(a,b)=>{let s=0;for(let n=a;n<b;n++)s+=price(n);return s};

const B=[null];FLIGHT.forEach(({s,l,r},f)=>{const d=document.createElement('div');d.className='flight';d.innerHTML=`<img src="img/skala-${f}.webp" alt="" width="1024" height="1536" loading="lazy">`;s.forEach(([t,b],j)=>{const k=j/7,e=document.createElement('button'),L=l[0]+(l[1]-l[0])*k,R=r[0]+(r[1]-r[0])*k;e.type='button';e.dataset.n=f*8+j+1;e.style.cssText=`top:${t}%;height:${b-t}%;left:${L}%;width:${R-L}%`;d.append(e);B.push(e)});$('#flights').append(d)});
H.forEach((h,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<img src="img/mouri-${i}.webp" alt="" width="88" height="88">${h.n}`;b.onclick=()=>pick(i);$('#chips').append(b)});
document.querySelectorAll('[data-h]').forEach(a=>a.onclick=()=>pick(+a.dataset.h));

// width in hundredths of the step, which cat, how far it hangs over the edge
const CAT=[[39,0],[45,1,36],[41,2],[34,3],[26,4],[45,5]];
const cat=n=>{const[w,c,y=0]=CAT[([...booked].indexOf(n)+st.h*2+st.m)%6];return`<img src="img/gata-${c}.webp" alt="" style="--w:${w}%;--x:${n%2*(46-w)+1}%;--y:${y}%">`};
function pick(i){st.h=i;st.g=Math.min(st.g,H[i].g);load();if(st.a&&!free(st.a))st.a=st.b=0;if(st.b&&!clear(st.a,st.b))st.b=0;paint()}
function paint(t){const h=H[st.h],[y,m]=months[st.m];[...$('#chips').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===st.h));const c=$('#chips'),k=c.children[st.h];c.scrollLeft=k.offsetLeft-c.offsetLeft-50;$('#mon').textContent=`${MONN[m]} ${y}`;$('#mp').disabled=!st.m;$('#mn').disabled=st.m===months.length-1;$('#gn').textContent=st.g===1?'1 άτομο':st.g+' άτομα';$('#gm').disabled=st.g<2;$('#gp').disabled=st.g>=h.g;
 for(let n=1;n<33;n++){const b=B[n],top=n===len+1,f=free(n),end=!f&&st.a&&!st.b&&n>st.a&&clear(st.a,n),sel=st.a&&n>=st.a&&n<=(st.b||st.a);b.hidden=n>len+1;if(b.hidden)continue;
  b.innerHTML=`<b>${top?1:n}</b>${top?MON[m+1]:WD[wd(n)].slice(0,3)}${sel?`<span class="paw" style="--d:${n-st.a}"></span>`:booked.has(n)?cat(n):f?`<i>${price(n)} €</i>`:''}`;
  b.className=sel?'in'+(n>st.a&&n<st.b?' mid':''):'';b.setAttribute('aria-disabled',!(f||end||top));b.setAttribute('aria-pressed',!!sel);b.setAttribute('aria-label',top?`${date(n)}, μόνο για αναχώρηση`:`${WD[wd(n)]} ${date(n)}, ${n<=st.past?'πέρασε':f?price(n)+' € η νύχτα':'κλεισμένη'}`)}
 $('#go').disabled=!st.b;const q=st.b-st.a;$('#say').innerHTML=t||(st.b?`<b>${q===1?'1 νύχτα':q+' νύχτες'}, ${span(st.a,st.b)} €</b>Ανεβαίνετε ${on(st.a)} και φεύγετε ${on(st.b)}.`:st.a?`<b>Φτάνετε ${on(st.a)}</b>Πατήστε τώρα το σκαλί που φεύγετε.`:`<b>Πατήστε το σκαλί που φτάνετε</b>Από ${h.p} € τη νύχτα. Όπου κοιμάται γάτα, είναι κλεισμένο.`)}
function wake(n){const i=B[n]?.querySelector('img');if(!i)return;const s=i.src,c=i.style.cssText;i.src='img/gata-6.webp';i.style.cssText='--w:30%;--x:8%';i.className='awake';setTimeout(()=>{i.src=s;i.style.cssText=c;i.className=''},1600)}
function tap(n){if(st.a&&!st.b&&n>st.a){if(clear(st.a,n)){st.b=n;return paint()}let c=st.a;while(free(c))c++;paint(`<b>Στη μέση κοιμάται γάτα</b>${cap(on(c))} είναι κλεισμένο. Φύγετε ως τότε ή δείτε άλλο σπίτι.`);return wake(c)}
 if(!free(n)){paint(n>len?'<b>Αυτό είναι μόνο για αναχώρηση</b>Πατήστε πρώτα το σκαλί που φτάνετε.':n<=st.past?'<b>Αυτή η μέρα πέρασε</b>Διαλέξτε πιο ψηλά σκαλί.':`<b>Την ξυπνήσατε</b>${cap(on(n))} είναι κλεισμένο. Διαλέξτε σκαλί χωρίς γάτα.`);return wake(n)}
 st.a=n;st.b=0;paint()}
$('#flights').onclick=e=>{const b=e.target.closest('button');if(b)tap(+b.dataset.n)};
const turn=(id,f)=>$(id).onclick=()=>{f();paint()};turn('#mp',()=>{st.m--;st.a=st.b=0;load()});turn('#mn',()=>{st.m++;st.a=st.b=0;load()});turn('#gm',()=>st.g--);turn('#gp',()=>st.g++);

/* the cats and their jobs */
[['Μαρίδα','Διευθύντρια. Ώρες γραφείου δεν έχει.'],['Σορόκος','Νυχτοφύλακας. Τη μέρα αναρρώνει.'],['Λουκούμης','Υπεύθυνος γυμναστικής.'],['Κυρία Φρόσω','Υποδοχή. Σας είδε. Δεν εντυπωσιάστηκε.'],['Σεισμός','Συντήρηση. Κάτι ψάχνει κάτω από το έπιπλο από πέρσι.'],['Αφρούλα','Σπα και χαλάρωση. Διδάσκει με το παράδειγμα.'],['Παράπονος','Τμήμα παραπόνων. Τα ακούει όλα και δεν κάνει τίποτα.'],['Καπετάνιος','Λιμάνι. Εγκρίνει τα πλοία ένα ένα.']].forEach(([n,t],i)=>{const l=document.createElement('li');l.innerHTML=`<button type="button"><span><img src="img/gata-${i}.webp" alt="" loading="lazy"></span><b>${n}</b><span>${t}</span></button>`;const b=l.firstChild,s=b.lastChild;b.onclick=()=>{b.classList.remove('up');void b.offsetWidth;b.classList.add('up');s.textContent=['Τι;','Μρρ. Μετά τις έξι.','Πέντε λεπτά ακόμα.','Έχετε κράτηση;','Μην κοιτάτε. Δουλεύω.','Σσσ.','Να το γράψετε. Εις τριπλούν.','Άδεια απόπλου έχετε;'][i];clearTimeout(b.t);b.t=setTimeout(()=>s.textContent=t,2600)};$('#staff').append(l)});

/* the request: a postcard of the stay and a message */
const pic=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
async function card(){const w=1200,h=800,c=document.createElement('canvas'),x=c.getContext('2d'),q=st.b-st.a,[im,ct]=await Promise.all([pic(`img/spiti-${st.h}.webp`),pic(`img/gata-${[7,3,0,5][st.h]}.webp`)]);c.width=w;c.height=h;x.fillStyle='#fbf8f2';x.fillRect(0,0,w,h);const k=720/im.height;x.save();x.beginPath();x.rect(40,40,740,720);x.clip();x.drawImage(im,40-(im.width*k-740)*[.75,.35,.3,.45][st.h],40,im.width*k,720);x.restore();
 x.strokeStyle='#ad1b56';x.lineWidth=3;x.setLineDash([9,7]);x.strokeRect(930,44,222,196);const s=Math.min(190/ct.width,160/ct.height);x.drawImage(ct,1041-ct.width*s/2,222-ct.height*s,ct.width*s,ct.height*s);x.fillStyle='#17353c';x.font='92px Didot,serif';x.fillText(String(q),826,392);const o=x.measureText(String(q)).width;x.font='46px Didot,serif';x.fillText(q===1?'σκαλί':'σκαλιά',840+o,392);x.font='400 29px Sofia,sans-serif';[`Το σπίτι ${H[st.h].n.replace(/^./,a=>a.toLowerCase())}`,date(st.a),on(st.b,'ως')].forEach((t,i)=>{x.fillText(t,828,462+i*58,332);x.fillRect(828,478+i*58,332,1.5)});x.font='34px Didot,serif';x.fillText('31 σκαλιά, Άνω Σύρος',828,748,332);return c.toDataURL('image/png')}
$('#go').onclick=async()=>{const q=st.b-st.a;$('#pc').src=await card();$('#msg').textContent=`Καλησπέρα! Θα ήθελα το σπίτι «${H[st.h].n}», ${on(st.a,'από')} ${on(st.b,'ως')} ${months[st.m][0]}, ${q===1?'1 νύχτα':q+' νύχτες'}, για ${st.g===1?'1 άτομο':st.g+' άτομα'}. Είδα τιμή ${span(st.a,st.b)} €. Είναι ελεύθερο;`;$('#dlg').showModal();$('#dlg').scrollTop=0};
$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText($('#msg').textContent);$('#note').textContent='Αντιγράφηκε. Η σελίδα είναι δείγμα, οπότε εδώ σταματάει.'}catch{getSelection().selectAllChildren($('#msg'));$('#note').textContent='Το μήνυμα είναι επιλεγμένο. Αντιγράψτε το με το πληκτρολόγιο.'}};
$('#dl').onclick=()=>{const a=document.createElement('a');a.href=$('#pc').src;a.download='31-skalia.png';a.click()};$('#cl').onclick=()=>$('#dlg').close();
load();paint()}
