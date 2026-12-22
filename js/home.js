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
  film();
}

// one camera move over photographs: up to the lit glass door, through the living room window, out into summer
function film(){
  $('film').classList.add('on');const cam=$('cam'),im=i=>$(i).firstElementChild,H={im:im('house'),r:2200/1477},R={r:1600/1067},V={im:im('summer'),r:1600/1067};
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(p,a,b)=>cl((p-a)/(b-a)),io=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;let vw,vh,P=0;
  // put the point (fx,fy) of a photo at (sx,sy) on screen, s times its cover size, always covering the given frame
  const place=(node,r,fx,fy,s,sx=vw/2,sy=vh/2,fill=[0,0,vw,vh])=>{const w=Math.max(vw,vh*r)*s,h=w/r;let x=sx-fx*w,y=sy-fy*h;if(fill){x=cl(x,fill[2]-w,fill[0]);y=cl(y,fill[3]-h,fill[1])}node.style.width=w/s+'px';node.style.height=h/s+'px';node.style.transform=`translate(${x}px,${y}px) scale(${s})`;return{x,y,w,h}};
  const D={x:.492,y:.699,w:.077,h:.203},W={x:.321,y:.35,w:.105,h:.33},B={x:.311,y:.35,w:.31,h:.38};
  const zoom=(r,t,q)=>{const w=Math.max(vw,vh*r),h=w/r,S=Math.max(vw/(q.w*w),vh/(q.h*h))*1.04,s=Math.exp(Math.log(S)*t),k=(1/s-1/S)/(1-1/S);return{s,k,w,h}};
  function draw(){
    const p=P,a=io(seg(p,.05,.36)),tall=vw<vh*1.1,f0={x:.4915,y:tall?.52:.4},g0={x:tall?.3:.42,y:.46};
    const h=$('house'),ins=$('inside');h.style.visibility=a<1?'visible':'hidden';ins.style.visibility=p>.05?'visible':'hidden';
    const b=io(seg(p,.6,.84));let sn,rm;
    if(a<1){const z=zoom(H.r,a,D),q=place(H.im,H.r,mix(D.x,f0.x,z.k),mix(D.y,f0.y,z.k),z.s),l=q.x+(D.x-D.w/2)*q.w,t=q.y+(D.y-D.h/2)*q.h,dw=D.w*q.w,dh=D.h*q.h;
      ins.style.clipPath=`inset(${Math.max(0,t)}px ${Math.max(0,vw-l-dw)}px ${Math.max(0,vh-t-dh)}px ${Math.max(0,l)}px)`;ins.style.opacity=io(seg(a,.3,.62));
      sn={fx:g0.x,fy:g0.y,s:Math.min(1,Math.max(dw/vw,dh/vh)),sx:l+dw/2,sy:t+dh/2,fill:[Math.max(0,l),Math.max(0,t),Math.min(vw,l+dw),Math.min(vh,t+dh)]};
    }else{ins.style.clipPath='none';ins.style.opacity=1;const z=zoom(R.r,b,W);sn={fx:mix(W.x,g0.x,z.k),fy:mix(W.y,g0.y,z.k),s:z.s*mix(1,1.06,seg(p,.36,.6))}}
    for(const n of ['snow','room'])rm=place(im(n),R.r,sn.fx,sn.fy,sn.s,sn.sx??vw/2,sn.sy??vh/2,sn.fill);
    $('snow').style.opacity=1-io(seg(p,.48,.62));$('snow').style.visibility=$('room').style.visibility=b<1?'inherit':'hidden';$('room').style.opacity=1-seg(b,.86,1);
    // summer hangs behind the glass, then opens to the whole frame
    const cover=Math.max(B.w*rm.w/Math.max(vw,vh*V.r),B.h*rm.h/(Math.max(vw,vh*V.r)/V.r))*1.12,vs=Math.min(1,cover),e=io(seg(vs,.45,1));place(V.im,V.r,.5,.5,vs*mix(1,1.05,seg(p,.84,1)),mix(rm.x+B.x*rm.w,vw/2,e),mix(rm.y+B.y*rm.h,vh/2,e),vs>=1?undefined:null);
    const show=(n,o,y)=>{const x=$(n);x.style.opacity=o;x.style.visibility=o>.01?'visible':'hidden';x.style.transform=`translateY(${y}px)`};
    show('l1',1-seg(p,.06,.13),-60*seg(p,.04,.13));show('l2',Math.min(seg(p,.37,.42),1-seg(p,.55,.6)),30*(1-io(seg(p,.37,.43))));show('l3',seg(p,.83,.89),30*(1-io(seg(p,.83,.9))));
    cam.classList.toggle('day',p>.74);$('flakes').style.opacity=1-seg(p,.08,.26);snowing=p<.26;
  }
  let snowing=true;const size=()=>{vw=cam.clientWidth;vh=cam.clientHeight;draw();flakes()};
  ScrollTrigger.create({trigger:'#film',start:'top top',end:'bottom bottom',scrub:.6,animation:gsap.to({},{duration:1,ease:'none',onUpdate(){P=this.progress();draw()}})});
  // falling snow, three depths
  const cv=$('flakes'),c=cv.getContext('2d');let F=[],run=0,last=0;
  function flakes(){const d=Math.min(2,devicePixelRatio||1);cv.width=vw*d;cv.height=vh*d;c.setTransform(d,0,0,d,0,0);F=Array.from({length:Math.min(150,vw*vh/7000|0)},(_,i)=>{const z=i%9===0?3:i%3===0?1.7:1;return{x:Math.random()*vw,y:Math.random()*vh,r:z*(.7+Math.random()*.7),v:z*(14+Math.random()*12),w:Math.random()*6,o:z>2?.32:.75}});if(!run)requestAnimationFrame(fall);run=1}
  function fall(t){requestAnimationFrame(fall);const dt=Math.min(.05,(t-last)/1000);last=t;if(!snowing||document.hidden)return;c.clearRect(0,0,vw,vh);for(const f of F){f.y+=f.v*dt;f.x+=Math.sin(t/1700+f.w)*f.r*7*dt;if(f.y>vh+9){f.y=-9;f.x=Math.random()*vw}c.globalAlpha=f.o;c.fillStyle='#fff';c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}}
  size();let ow=vw;addEventListener('resize',()=>{if(cam.clientWidth!==ow||Math.abs(cam.clientHeight-vh)>1){ow=cam.clientWidth;size()}});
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
