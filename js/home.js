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

// the lake moves: the still reflection is bent by small waves, and a touch leaves a ring
if(!calm){
  const cv=$('lake'),gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'}),im=new Image;
  if(gl){im.src='img/p/water.jpg';im.decode().then(()=>{
    const p=gl.createProgram(),sh=(t,x)=>{const s=gl.createShader(t);gl.shaderSource(s,x);gl.compileShader(s);gl.attachShader(p,s)};
    sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}');
    sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D s;uniform float t;uniform vec3 r[4];
// v is the strip of water, w the same point on the lake's surface seen from above
vec2 lake(vec2 q){float z=1./(q.y+.16);return vec2((q.x-.5)*z*5.,z*3.);}
float wave(vec2 w,vec2 d,float f,float k){return cos(dot(w,d)*f+t*k);}
void main(){vec2 w=lake(v);vec2 g=vec2(0.);
g+=vec2(.25,.9)*wave(w+.35*sin(w.yx*1.7+t*.23),vec2(.22,1.),5.2,1.25);
g+=vec2(-.4,.7)*wave(w+.3*sin(w.yx*2.3-t*.31),vec2(-.45,.9),8.7,1.7)*.7;
g+=vec2(.7,.5)*wave(w,vec2(.8,.6),13.,2.3)*.4;
g+=vec2(-.3,.8)*wave(w+.2*sin(w.yx*4.1),vec2(-.15,1.),21.,3.1)*.3;
float calmer=.55+.45*sin(w.x*.9+t*.11)*sin(w.y*1.3-t*.07);g*=calmer;
for(int i=0;i<4;i++){float a=t-r[i].z;if(a>0.&&a<5.){vec2 d=w-lake(r[i].xy);float l=length(d)+.001,e=l-a*.55;g+=d/l*cos(e*22.)*exp(-e*e*26.)*exp(-a*.8)*3.;}}
float n=.25+.75*v.y;vec2 q=v+vec2(g.x*.004,g.y*.052)*n;q.y=clamp(q.y,.045,.985);
float m=texture2D(s,vec2(v.x,.5+v.y*.5)).r;vec3 c=texture2D(s,vec2(q.x,q.y*.5)).rgb;
c+=vec3(1.,.86,.66)*smoothstep(.95,2.1,g.y)*.16*n;c*=1.+g.y*.05;
gl_FragColor=vec4(c*m,m);}`);
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const at=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const [k,x] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);
    const T=gl.getUniformLocation(p,'t'),R=gl.getUniformLocation(p,'r'),rings=new Float32Array(12).fill(-99),now=()=>performance.now()/1000;let next=0,on=false;
    const size=()=>{const b=cv.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1,1600/b.width);cv.width=b.width*k;cv.height=b.height*k;gl.viewport(0,0,cv.width,cv.height)};size();addEventListener('resize',size);
    cv.addEventListener('pointerdown',e=>{const b=cv.getBoundingClientRect();rings.set([(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,now()],next*3);next=(next+1)%4});
    const loop=()=>{if(!on)return;gl.uniform1f(T,now());gl.uniform3fv(R,rings);gl.drawArrays(gl.TRIANGLES,0,3);requestAnimationFrame(loop)};
    new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was)loop()}).observe(cv);
  }).catch(()=>{})}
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
