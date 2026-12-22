/* The café's name written in milk on coffee. A finger drags the surface like a spoon; left alone, the milk finds the name again. */
(()=>{
const box=document.querySelector('.coffee'),cv=box.querySelector('canvas'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
const V='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}',H='precision highp float;varying vec2 v;uniform vec2 as,px;';
const START=H+`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec2 p=v*as*5.5+4.;vec2 w=vec2(fbm(p+3.),fbm(p+9.));float c=fbm(p*1.1+w*2.8);gl_FragColor=vec4(0.,clamp((c-.24)*1.6,0.,1.),fbm(p*8.+w*4.),1.);}`;
// c: where, d: how far the spoon moved, r2: milk dropped, back: how strongly the name returns
const STEP=H+`uniform sampler2D t,word;uniform vec2 c,d;uniform float r2,sg,back;
vec4 cub(vec2 u){vec2 s=u/px-.5,i=floor(s),f=s-i;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w;vec2 a=(i-.5)*px,b=(i+.5+o)*px,e=(i+2.5)*px;
 return clamp((texture2D(t,vec2(b.x,a.y))*w.x*w0.y+texture2D(t,vec2(a.x,b.y))*w0.x*w.y+texture2D(t,b)*w.x*w.y+texture2D(t,vec2(e.x,b.y))*w3.x*w.y+texture2D(t,vec2(b.x,e.y))*w.x*w3.y)/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.,1.);}
void main(){vec2 q=(v-c)*as;float l=dot(q,q),E=exp(-l/sg),k=2.*(d.x*q.y-d.y*q.x)*E/sg;vec2 s=-(d*E-k*vec2(q.y,-q.x));
 if(r2>0.){if(l<r2){vec4 z=texture2D(t,v);gl_FragColor=vec4(1.,z.gba);return;}s+=q*(sqrt(1.-r2/l)-1.);}
 vec4 z=dot(s,s)<dot(px,px)*.01?texture2D(t,v):cub(v+s/as);
 if(back>0.){float g=texture2D(word,v).r-z.r;z.r+=sign(g)*min(abs(g),max(abs(g)*back,.006));}gl_FragColor=z;}`;
const SHOW=H+`uniform sampler2D t;float m(vec2 u){return smoothstep(.34,.66,texture2D(t,u).r);}
void main(){vec4 a=texture2D(t,v);vec2 e=px*1.6;float k=m(v);vec2 g=vec2(m(v+vec2(e.x,0.))-m(v-vec2(e.x,0.)),m(v+vec2(0.,e.y))-m(v-vec2(0.,e.y)));
 float o=(texture2D(t,v+vec2(e.x*5.,0.)).r+texture2D(t,v-vec2(e.x*5.,0.)).r+texture2D(t,v+vec2(0.,e.y*5.)).r+texture2D(t,v-vec2(0.,e.y*5.)).r)*.25;
 vec3 c=mix(vec3(.030,.0075,.002),vec3(.115,.034,.007),a.g);c=mix(c,vec3(.25,.095,.022),smoothstep(.55,1.,a.g)*.7);c*=.82+.36*a.b;c=mix(c,vec3(.30,.13,.04),o*(1.-k)*.5);
 vec3 w=mix(vec3(.80,.62,.41),vec3(.93,.86,.74),smoothstep(.5,.98,a.r*.5+o*.5));w*=.95+.08*a.b;
 vec3 r=mix(c,w,k)*(1.+dot(g,vec2(-.6,.75))*.20);vec2 u=(v-vec2(.30,.86))*as;r*=.42*exp(-dot(u,u)*.30)+.62;gl_FragColor=vec4(pow(r,vec3(1./2.2)),1.);}`;
let P,T,F,word,W=0,H0=0,A=[1,1],cur=0,raf=0,seen=true,spoon=null,puffs=[],idle=9,left=0,demo=null,touched=false,last=0;
const prog=f=>{const p=gl.createProgram();for(const [k,s] of [[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};return{p,u:n=>u[n]??=gl.getUniformLocation(p,n)}};
const tex=src=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);src?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H0,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of ['MIN','MAG'])gl.texParameteri(gl.TEXTURE_2D,gl[`TEXTURE_${k}_FILTER`],gl.LINEAR);for(const k of 'ST')gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_WRAP_'+k],gl.CLAMP_TO_EDGE);return t};
const use=(p,fb)=>{gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H0);gl.uniform2f(p.u('as'),A[0],A[1]);gl.uniform2f(p.u('px'),1/W,1/H0)};
function letters(){const c=document.createElement('canvas');c.width=W;c.height=H0;const x=c.getContext('2d'),k=W/cv.clientWidth,b=cv.getBoundingClientRect();x.fillStyle='#000';x.fillRect(0,0,W,H0);x.fillStyle='#fff';
 // exactly where the page's own heading stands
 for(const s of box.querySelectorAll('h1 span')){const r=s.getBoundingClientRect(),y=getComputedStyle(s);x.font=`${y.fontWeight} ${parseFloat(y.fontSize)*k}px ${y.fontFamily}`;const m=x.measureText(s.textContent),wd=r.width*k;x.textBaseline='alphabetic';const mid=(r.top+r.height/2-b.top)*k,f=(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2;x.save();x.translate((r.left-b.left)*k,mid+f);x.scale(wd/m.width,1);x.fillText(s.textContent,0,0);x.restore()}
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);if(word)gl.deleteTexture(word);word=tex(c)}
function build(){const w=cv.clientWidth,h=cv.clientHeight,k=Math.min(devicePixelRatio||1,2,Math.sqrt(1.5e6/(w*h)));W=cv.width=Math.round(w*k);H0=cv.height=Math.round(h*k);A=[w/h,1];
 if(T)T.forEach(t=>gl.deleteTexture(t));T=[tex(),tex()];F=T.map(t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f});letters();for(const f of F){use(P.start,f);gl.drawArrays(gl.TRIANGLES,0,3)}}
function step(x,y,dx,dy,r2,sg,back){use(P.step,F[1-cur]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,word);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T[cur]);const u=P.step.u;gl.uniform1i(u('t'),0);gl.uniform1i(u('word'),1);gl.uniform2f(u('c'),x,y);gl.uniform2f(u('d'),dx,dy);gl.uniform1f(u('r2'),r2);gl.uniform1f(u('sg'),sg);gl.uniform1f(u('back'),back);gl.drawArrays(gl.TRIANGLES,0,3);cur=1-cur}
function show(){use(P.show,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T[cur]);gl.uniform1i(P.show.u('t'),0);gl.drawArrays(gl.TRIANGLES,0,3)}
const SG=()=>.0085*Math.min(1,A[0]*1.3),RET=80; // spoon width, frames the name needs to come back
function stir(s,dt){const dx=(s.x-s.px)*A[0],dy=s.y-s.py,d=Math.hypot(dx,dy);if(d<1e-4){s.still=(s.still||0)+dt;if(s.still>.22&&!demo)step(s.x,s.y,0,0,.00007+.00005*Math.random(),SG(),0);return}s.still=0;
 const n=Math.min(4,Math.ceil(d/.05));for(let i=1;i<=n;i++)step(s.px+(s.x-s.px)*i/n,s.py+(s.y-s.py)*i/n,dx/n*.9,dy/n*.9,0,SG(),0);
 s.vx=dx/dt;s.vy=dy/dt;s.px=s.x;s.py=s.y}
function frame(t){raf=0;const dt=Math.min(.034,Math.max(.008,(t-last)/1000));last=t;let busy=false;
 if(demo){demo.t+=dt;if(demo.t>1.5&&!spoon)spoon={x:-.02,y:.5,px:-.02,py:.5};if(spoon){const k=Math.min(1,(demo.t-1.5)/1.5),e=k*k*(3-2*k);spoon.x=-.02+e*1.0;spoon.y=.5+.17*Math.sin(e*9.4);if(k==1){release();demo=null}}busy=true}
 if(spoon){stir(spoon,dt);idle=0;left=RET;busy=true}
 else{for(const p of puffs){p.x+=p.vx*dt/A[0];p.y+=p.vy*dt;step(p.x,p.y,p.vx*dt*.8,p.vy*dt*.8,0,SG()*1.3,0);const f=Math.exp(-dt*4.2);p.vx*=f;p.vy*=f;busy=true}puffs=puffs.filter(p=>Math.hypot(p.vx,p.vy)>.03);
  idle+=dt;if(left>0){busy=true;if(idle>(demo||!touched?.7:2.6)){step(9,9,0,0,0,.01,.055);left--}}}
 show();if(busy&&seen)go()}
const go=()=>{if(!raf)raf=requestAnimationFrame(frame)};
function release(){if(spoon&&spoon.vx!==undefined&&!spoon.still){const l=Math.hypot(spoon.vx,spoon.vy),k=Math.min(1,1.6/l||1);puffs.push({x:spoon.x,y:spoon.y,vx:spoon.vx*k,vy:spoon.vy*k})}spoon=null}
const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)/b.width,1-(e.clientY-b.top)/b.height]};let id=null;
cv.addEventListener('pointerdown',e=>{if(id!==null||e.button>0)return;demo=null;puffs=[];touched=true;id=e.pointerId;cv.setPointerCapture(id);const [x,y]=pos(e);spoon={x,y,px:x,py:y};last=performance.now();go()});
cv.addEventListener('pointermove',e=>{if(e.pointerId===id&&spoon)[spoon.x,spoon.y]=pos(e)});const up=e=>{if(e.pointerId===id){id=null;release();go()}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const settle=()=>{for(let i=0;i<RET;i++)step(9,9,0,0,0,.01,.055);left=0;show()};
const boot=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);T=word=null;P={start:prog(START),step:prog(STEP),show:prog(SHOW)};build()};
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&P){last=performance.now();go()}}).observe(cv);
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{boot();settle()});
Promise.all([document.fonts.load('800 100px "Sofia X"','Μικρό Δέντρο'),document.fonts.ready]).then(()=>{try{boot()}catch(e){console.warn(e);return}box.classList.add('live');if(calm)settle();else{demo={t:0};left=RET;idle=0;last=performance.now();show();go()}
 let w=cv.clientWidth,h=cv.clientHeight;new ResizeObserver(()=>{if(cv.clientWidth==w&&Math.abs(cv.clientHeight-h)<2)return;w=cv.clientWidth;h=cv.clientHeight;demo=spoon=null;puffs=[];build();settle()}).observe(cv)});
})();
