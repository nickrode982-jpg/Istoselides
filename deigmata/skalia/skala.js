// The staircase: a small 3D model drawn with WebGL2, nothing loaded from outside.
// x to the right, y up, z towards the viewer. Thirty-one steps in four flights that turn.
const SKALA=(()=>{
const R=.28,DZ=2.1,F=n=>n>>3,hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const HOUSE=[{x:-1.75,y:.14,z:.05,w:2.3,d:1.9,c:'#ffc52e'},{x:10.45,y:8*R,z:-1.15,w:2.5,d:2.5,c:'#ff5c94'},{x:-1.85,y:16*R,z:-3.25,w:2.4,d:2.6,c:'#2fbf8a'},{x:10.45,y:24*R,z:-5.3,w:2.5,d:2.5,c:'#ff8a3d'}];
// the middle of the tread of a day, 32 being the top
const at=n=>{const k=F(n-1),j=n-8*k;return[k%2?8.5-j:j-.5,n*R,-k*DZ]};
// where somebody stands who is between two days: on a turn they cross the landing
function way(d){d=Math.max(1,Math.min(32,d));const n=Math.floor(d),t=d-n;if(!t)return at(n);const a=at(n),b=at(n+1),hop=Math.sin(t*Math.PI)*.16;if(a[2]===b[2])return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*Math.min(1,t*1.8)+hop,a[2]];
 const s=n%16?1:-1,X=a[0]+s;return t<.34?[a[0]+s*t/.34,a[1]+hop,a[2]]:t<.66?[X,a[1]+hop,a[2]+(b[2]-a[2])*(t-.34)/.32]:[X+(b[0]-X)*(t-.66)/.34,a[1]+(b[1]-a[1])*(t-.66)/.34+hop,b[2]]}

/* shapes: everything is an extruded outline or a ball with flat sides */
let V;const begin=()=>V=[],tri=(a,b,c,n,col,id)=>{for(const p of[a,b,c])V.push(...p,...n,...col,id)};
const cross=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(q=>q/l)};
const face=(a,b,c,col,id)=>tri(a,b,c,cross(a,b,c),col,id);
function ext(P,y0,y1,col,id=0,s=1){const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length,T=P.map(([x,z])=>[cx+(x-cx)*s,y1,cz+(z-cz)*s]),B=P.map(([x,z])=>[x,y0,z]);
 for(let i=0;i<P.length;i++){const j=(i+1)%P.length;face(B[i],B[j],T[j],col,id);if(s)face(B[i],T[j],T[i],col,id);if(i>1)face(T[0],T[i-1],T[i],col,id)}}
const box=(x,y,z,w,h,d,c,id,s)=>ext([[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]],y,y+h,typeof c==='string'?hex(c):c,id,s);
const cyl=(x,y,z,r,h,c,id,s,n=12)=>ext(Array.from({length:n},(_,i)=>{const a=-i/n*Math.PI*2;return[x+Math.cos(a)*r,z+Math.sin(a)*r]}).map(([a,b])=>[a,b]),y,y+h,hex(c),id,s);
function ball(x,y,z,r,c,n=8,m=5,half){const col=hex(c),p=(i,j)=>{const a=-i/n*Math.PI*2,b=(half?0:-Math.PI/2)+j/m*(half?Math.PI/2:Math.PI);return[x+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*r,z+Math.sin(a)*Math.cos(b)*r]};
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=p(i,j),b=p(i+1,j),d=p(i+1,j+1),e=p(i,j+1);if(j||half)face(a,b,d,col,0);if(j<m-1)face(a,d,e,col,0)}}
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const bush=(x,y,z,w,h,d,c,n)=>{for(let i=0;i<n;i++)ball(x+(rnd()-.5)*w,y+(rnd()-.5)*h,z+(rnd()-.5)*d,.13+rnd()*.13,rnd()<.16?'#2f8f5b':c,5,3)};
const pot=(x,y,z,c='#3ea56a')=>{cyl(x,y,z,.13,.26,'#e0633a',0,1.25,8);ball(x,y+.4,z,.2,c,6,4)};
const cypress=(x,y,z,h)=>{cyl(x,y,z,.07,.3,'#7b4a2c',0,1,6);cyl(x,y+.25,z,.34,h,'#1f7a55',0,.08,7)};
const lamp=(x,y,z)=>{box(x,y,z,.07,1,.07,'#0e1c4a');box(x,y+1,z,.2,.24,.2,'#ffe6a3',100)};
// half a disc on a wall that looks to z+
const arch=(x,y,z,r,c,id=0)=>{for(let i=0;i<10;i++){const p=j=>[x+Math.cos(j/10*Math.PI)*r,y+Math.sin(j/10*Math.PI)*r,z];face([x,y,z],p(i),p(i+1),hex(c),id)}};
// one window or door on a wall that looks to z+ or to x+
const hole=(X,x,y,z,w,h,c,id)=>X?box(x,y,z,.06,h,w,c,id):box(x,y,z,w,h,.06,c,id);
function window_(X,x,y,z,w,h,c){hole(X,x,y,z,w,h,'#173a8f',100);for(const s of[-1,1]){const o=s*(w/2+.13);hole(X,X?x+.02:x+o,y-.03,X?z+o:z+.02,.24,h+.06,c)}}

function world(){begin();const sand='#f2c27c',sand2='#eeb264',wall='#ffffff',stone='#dd9a55';
 for(let n=1;n<32;n++){const[x,y,z]=at(n);box(x,0,z,1,y-.3,1.6,F(n-1)%2?sand2:sand);box(x,y-.3,z,1,.3,1.6,wall,n)}
 // landings, each a terrace that goes down to the water
 const land=(x0,x1,z0,z1,y,c)=>{box((x0+x1)/2,0,(z0+z1)/2,x1-x0,y-.14,z1-z0,c);box((x0+x1)/2,y-.14,(z0+z1)/2,x1-x0+.1,.14,z1-z0+.1,wall)};
 land(-3.4,0,-1.05,1.7,.14,stone);land(8,12,-2.9,.8,8*R,sand);land(-3.4,0,-5,-1.3,16*R,sand2);land(8,12,-7.1,-3.4,24*R,sand);land(-3.4,1,-9.6,-5.5,32*R,sand2);land(1,12,-9.6,-7.1,32*R-.4,sand);
 // low walls behind each flight, and what grows on them
 for(let k=0;k<4;k++){box(4,0,-k*DZ-1.05,8,(8*k+(k<3?8:7))*R+.05,.5,k%2?sand:sand2);}
 for(const[x,y,z,w,h,d,n]of[[9,8*R+1.7,.0,1,.8,.5,26],[8.9,8*R+2.2,-.6,.8,.5,1.1,22],[11.6,8*R+.6,.3,.7,1.1,.5,18],[6.6,8*R+.15,-1.05,2,.35,.4,20],[1.6,16*R+.1,-3.15,1.6,.4,.4,16],[6.9,24*R+.1,-5.25,1.5,.4,.4,15],[-2.9,1,.9,.4,.9,.4,9]])bush(x,y,z,w,h,d,'#ff3f86',n);
 // little doors and arches in the big walls under the steps
 for(const[x,y,z,h]of[[5.6,0,.82,.9],[7.2,.3,.82,.9],[1.4,2.2,-1.28,1.1],[3.1,2.3,-1.28,.8],[6.3,4.75,-3.38,.9],[1.3,6.5,-5.48,1.1],[2.9,6.6,-5.48,.8]]){box(x,y,z,.56,h,.06,'#173a8f',100);arch(x,y+h,z+.03,.28,'#173a8f',100)}
 // the houses: floor, a low wall and the furniture. The rest is a lid
 HOUSE.forEach((h,i)=>{const{x,y,z,w,d,c}=h,a=-w/2,b=-d/2,B=(X,Y,Z,W,H,D,C,id)=>box(x+X,y+Y,z+Z,W,H,D,C,id);B(0,0,0,w-.1,.06,d-.1,['#9fd3ff','#ffd9e6','#ffe9b8','#3a57c9'][i]);B(0,.06,b+.1,w-.1,.5,.1,wall);B(a+.1,.06,0,.1,.5,d-.1,wall);
  const bed=(X,Z,W,D)=>{B(X,.06,Z,W,.26,D,'#b8713f');B(X,.3,Z,W-.06,.14,D-.06,'#ffffff');B(X,.4,Z+D*.16,W,.1,D*.68,c);for(const s of W>.9?[-.25,.25]:[0])B(X+s*W,.44,Z-D*.34,W>.9?W*.4:W*.7,.1,.24,'#ffffff')};
  const table=(X,Z)=>{cyl(x+X,y+.06,z+Z,.05,.42,'#0e1c4a');cyl(x+X,y+.48,z+Z,.3,.06,'#ffffff');cyl(x+X,y+.54,z+Z,.07,.16,c)};
  if(i===0){bed(-.35,-.15,1.05,1.2);B(.75,.06,-.55,.45,.6,.5,'#ffffff');B(.75,.66,-.55,.47,.05,.52,'#173a8f');table(.7,.4);B(-.3,.07,.72,.9,.02,.3,'#173a8f')}
  if(i===1){bed(-.5,-.4,1.1,1.3);table(.65,-.6);B(.35,.06,.1,.3,.3,.3,c);B(.95,.06,.1,.3,.3,.3,c);pot(x-.9,y+.06,z+.85);B(.5,.07,.8,1,.02,.45,'#ffc52e')}
  if(i===2){bed(-.6,-.65,.8,1.1);bed(.5,-.65,.8,1.1);B(.55,.06,.65,.7,.3,.6,'#ff8a3d');B(.55,.36,.38,.7,.4,.12,'#ff8a3d');B(-.5,.07,.65,.9,.02,.7,'#2fbf8a')}
  if(i===3){bed(-.5,-.5,1.1,1.2);B(.55,.06,.55,1.1,.42,.6,'#ffffff');B(.55,.44,.55,.95,.05,.46,'#6fd0ff');B(1,.48,.35,.06,.24,.06,'#ffc52e');B(.7,.07,-.5,.7,.02,.9,c)}});
 pot(-.35,.14,1.3);pot(11.6,8*R,-2.5);pot(-3,16*R,-1.7,'#ff3f86');pot(-.5,16*R,-1.6);pot(11.6,24*R,-3.8);pot(8.4,24*R,-3.7,'#ffc52e');pot(8.3,.0+8*R,.5);
 cyl(8.4,8*R,-2.35,.1,1.2,'#7b4a2c',0,.8,7);for(const[a,b,c,r]of[[8.4,1.5,-2.35,.55],[8.75,1.25,-2.2,.4],[8.1,1.3,-2.5,.4]])ball(a,8*R+b,c,r,'#3ea56a',7,5);
 for(const[n,s]of[[1,1],[8,1],[17,1],[24,1]]){const[x,y,z]=at(n);lamp(x-.42,y,z-.7)}
 // the top: chapel with its dome and bell, and the neighbours
 const t=32*R;box(-1.6,t,-7.5,2.1,1.5,2.2,wall);cyl(-1.6,t+1.5,-7.5,.86,.35,'#ffffff',0,1,16);ball(-1.6,t+1.85,-7.5,.86,'#1746c8',16,6,true);box(-1.6,t+2.7,-7.5,.07,.5,.07,'#ffc52e');box(-1.6,t+2.95,-7.5,.3,.07,.07,'#ffc52e');
 box(-1.6,t,-6.38,.6,1,.06,'#1746c8');arch(-1.6,t+1,-6.35,.3,'#1746c8');for(const s of[-.3,.3])box(-.1+s,t,-6.7,.2,2.1,.24,wall);box(-.1,t+2.1,-6.7,.8,.5,.24,wall,0,.5);cyl(-.1,t+1.5,-6.7,.13,.26,'#ffc52e',0,.5,8);
 for(const[x,w,h,d,c]of[[2.1,1.7,1.5,1.6,'#ffd9a0'],[3.9,1.6,2.1,1.7,'#ffffff'],[5.6,1.6,1.3,1.5,'#ff9f8a'],[7.3,1.6,1.8,1.6,'#ffffff'],[9.1,1.7,2.3,1.7,'#ffd24d'],[10.9,1.6,1.5,1.6,'#ffffff']]){const y=t-.4,z=-8.5;box(x,y,z,w,h,d,c);box(x,y+h,z,w+.08,.12,d+.08,'#ffffff');window_(0,x-.35,y+h-.95,z+d/2,.28,.5,'#1746c8');window_(0,x+.4,y+h-.95,z+d/2,.28,.5,'#1746c8');window_(1,x+w/2,y+h-.95,z,.3,.5,'#1746c8')}
 cypress(1.1,t-.1,-9,1.9);cypress(11.7,24*R,-6.7,1.7);cypress(-3,t,-9,1.7);
 // the boat at the quay, and the foam around the hill
 const hull=(x,z,s,c)=>{const P=[[-1,.38],[.5,.42],[1.25,0],[.5,-.42],[-1,-.38]].map(([a,b])=>[x+a*s,z+b*s]);ext(P,0,.34*s,hex(c));ext(P.map(([a,b])=>[x+(a-x)*.84,z+(b-z)*.78]),.34*s,.36*s,hex('#b8713f'));box(x-.3*s,.36*s,z,.16*s,.06*s,.66*s,'#ffffff');box(x+.35*s,.36*s,z,.16*s,.06*s,.6*s,'#ffffff')};hull(-1.9,2.7,1,'#ff5c94');hull(3.4,3.1,.8,'#ffc52e');
 for(const[x,z,w]of[[1.6,1.25,1.3],[4.7,1.2,1.8],[7,1.5,.9],[9.6,1.3,1.6],[-4,1.9,.7],[.9,2.3,.7],[6,2.9,1],[12.6,0,.6],[10.7,2.4,.9]])box(x,.0,z,w,.02,.07,'#ffffff');
 const g=[-60,60];face([g[0],0,g[1]],[g[1],0,g[1]],[g[1],0,g[0]],[1,1,1],-1);face([g[0],0,g[1]],[g[1],0,g[0]],[g[0],0,g[0]],[1,1,1],-1);return V}
function lid(h,i){begin();const{w,d,c}=h,H=[1.75,2,1.9,2][i],t=.09,W='#ffffff',b=[W,W,W,W][i];box(0,.05,d/2,w,H,t,b);box(0,.05,-d/2,w,H,t,b);box(w/2,.05,0,t,H,d+t,b);box(-w/2,.05,0,t,H,d+t,b);box(0,H,0,w+t,.1,d+t,b);
 for(const s of[-1,1]){box(0,H+.1,s*d/2,w+.16,.16,.14,b);box(s*w/2,H+.1,0,.14,.16,d+.16,b)}
 box(-.45,.05,d/2+.05,.62,1.15,.06,c);arch(-.45,1.2,d/2+.08,.31,c);box(-.27,.6,d/2+.1,.06,.06,.05,'#0e1c4a');
 if(i===3){box(.5,.55,d/2+.05,1,1,.06,'#173a8f',100);box(w/2+.05,.5,0,.06,1,1.5,'#173a8f',100)}else{window_(0,.55,.75,d/2+.05,.42,.62,c);window_(1,w/2+.05,.75,.1,.5,.62,c)}
 if(i===0){box(.4,H+.1,-.4,.34,.55,.34,W);box(.4,H+.65,-.4,.42,.08,.42,c)}if(i===1)for(let k=0;k<5;k++)box(-.45+k*.0,1.42+k*.0,d/2+.34,.9,.06,.6,c);if(i===2){box(-.3,H+.1,0,1.2,.1,.8,c);box(.7,H+.1,-.6,.3,.3,.3,W)}if(i===3){for(const[a,e]of[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]])box(a,H+.1,e,.08,1,.08,W);box(0,H+1.1,0,2,.07,2,c)}return V}
function cat(c,c2){begin();const k=hex(c);ext([[-.24,.1],[-.14,.17],[.16,.17],[.24,.08],[.24,-.08],[.16,-.17],[-.14,-.17],[-.24,-.1]],0,.2,k,0,.72);ball(.25,.17,.08,.125,c,7,5);for(const s of[-.07,.07])box(.25+s,.25,.08,.07,.1,.05,c,0,.1);box(-.1,0,.19,.34,.07,.07,c2);box(.08,0,.19,.06,.075,.08,c);return V}
function man(c,c2,h,hat){begin();for(const s of[-.07,.07])box(s,0,0,.1,.3*h,.12,'#0e1c4a');box(0,.28*h,0,.34,.42*h,.24,c,0,.7);for(const s of[-.19,.19])box(s,.36*h,0,.08,.3*h,.1,c);ball(0,.82*h,0,.14,c2,8,6);if(hat){cyl(0,.9*h,0,.25,.03,'#ffe08a',0,1,12);cyl(0,.92*h,0,.14,.12,'#ffe08a',0,.8,10)}else ball(0,.86*h,-.03,.145,'#3b2415',8,6);return V}
function bag(c){begin();box(0,.05,0,.3,.36,.17,c);box(0,.41,0,.16,.07,.04,'#0e1c4a');return V}

/* light: what the sky looks like at each hour. bg, shade, sunlight, how much of the night it is */
const SKY=[[0,'#11164a',[.34,.38,.7],[.3,.34,.5],1],[5,'#11164a',[.34,.38,.7],[.3,.34,.5],1],[6.4,'#8a4fa8',[.6,.5,.72],[0,0,0],.5],[7.6,'#ee7d68',[.72,.6,.66],[.45,.32,.2],.1],[9.3,'#1c56e8',[.6,.66,.88],[.5,.44,.26],0],[16,'#1c56e8',[.6,.66,.88],[.5,.44,.26],0],[18,'#3a5be0',[.62,.6,.84],[.52,.38,.18],0],[19.6,'#ea5330',[.7,.52,.62],[.56,.34,.1],.25],[20.8,'#7a2f8f',[.52,.42,.72],[0,0,0],.8],[22,'#11164a',[.34,.38,.7],[.3,.34,.5],1],[24,'#11164a',[.34,.38,.7],[.3,.34,.5],1]].map(k=>[k[0],hex(k[1]),...k.slice(2)]);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function sky(h){h=(h%24+24)%24;let i=0;while(SKY[i+1][0]<h)i++;const a=SKY[i],b=SKY[i+1],t=(h-a[0])/(b[0]-a[0]),q=(h-6)/14*Math.PI,day=h>6.4&&h<20.8,d=day?[-Math.cos(q)*.9,Math.max(.32,Math.sin(q)),.62]:[-.5,.9,.6],l=Math.hypot(...d);return{bg:mix(a[1],b[1],t),amb:mix(a[2],b[2],t),sun:mix(a[3],b[3],t),night:a[4]+(b[4]-a[4])*t,dir:d.map(v=>v/l)}}

const cv=document.getElementById('c'),gl=cv.getContext('webgl2',{antialias:true,alpha:false});if(!gl)return{at,way,HOUSE,ok:false};
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;'+s);gl.compileShader(o);return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));['p','n','c','id'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const HEAD='in vec3 p,n,c;in float id;uniform vec4 T;uniform float Y;uniform mat4 L;vec3 tu(vec3 a){float s=sin(Y),k=cos(Y);return vec3(a.x*k+a.z*s,a.y,a.z*k-a.x*s);}';
let main,dark;
try{main=prog(HEAD+'uniform mat4 M;out vec3 N,C;out vec4 S;flat out int I;void main(){vec3 w=tu(p)*T.w+T.xyz;N=tu(n);C=c;I=int(id);S=L*vec4(w+N*.035,1.);gl_Position=M*vec4(w,1.);}',
'in vec3 N,C;in vec4 S;flat in int I;uniform sampler2DShadow D;uniform vec3 bg,amb,sun,dir,pc;uniform float night,P[33],W[33];out vec4 o;void main(){vec3 q=S.xyz*.5+.5;q.z-=.0012;float s=0.,e=1./2048.;for(int i=0;i<4;i++)s+=texture(D,q+vec3(float(i&1)-.5,float(i>>1)-.5,0.)*e*1.6);s*=.25;if(I==-1){o=vec4(bg*mix(.74,1.,s),1.);return;}vec3 c=C;if(I>0&&I<33){float k=P[I];c=mix(c,vec3(.62,.79,1.),W[I]);c=k<0.?mix(c,vec3(.72,.66,.72),-k):mix(c,pc,min(k,1.));}vec3 N1=normalize(N);vec3 r=c*(amb*(.86+.14*N1.y)+sun*max(dot(N1,dir),0.)*s*1.15);if(I==100)r=mix(r,vec3(1.,.8,.38),night);o=vec4(r,1.);}');
dark=prog(HEAD+'void main(){gl_Position=L*vec4(tu(p)*T.w+T.xyz,1.);}','void main(){}')}catch(e){console.warn(e.message);return{at,way,HOUSE,ok:false}}
const mesh=v=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);[3,3,3,1].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,[0,12,24,36][i])});return{a,n:v.length/10}};
const M={world:mesh(world()),lids:HOUSE.map((h,i)=>mesh(lid(h,i))),cats:[['#f08a3c','#ffd9b0'],['#2a2433','#ffffff'],['#f6efe6','#f08a3c']].map(c=>mesh(cat(...c))),men:[['#ff5c94','#e8b08a',1.05,1],['#ffc52e','#c98a5e',1.15,0],['#2fbf8a','#e8b08a',.78,0],['#ff8a3d','#c98a5e',.72,1]].map(m=>mesh(man(...m))),bags:['#ff8a3d','#1746c8'].map(c=>mesh(bag(c)))};
const SZ=2048,tex=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// a flat (parallel) view: three directions, a scale for each, a centre
const mat=(r,u,f,s,c,o)=>new Float32Array([r[0]*s[0],u[0]*s[1],-f[0]*s[2],0,r[1]*s[0],u[1]*s[1],-f[1]*s[2],0,r[2]*s[0],u[2]*s[1],-f[2]*s[2],0,-dot(r,c)*s[0]+o[0],-dot(u,c)*s[1]+o[1],dot(f,c)*s[2],1]);
const axes=(yaw,pitch)=>{const s=Math.sin(yaw),c=Math.cos(yaw),q=Math.sin(pitch),k=Math.cos(pitch);return[[c,0,-s],[-s*q,k,-c*q],[s*k,q,c*k]]};
/* cam: t centre, z pixels per unit, yaw, pitch, px/py where the centre falls on the canvas */
function draw(w,h,cam,S){const[r,u,f]=axes(cam.yaw,cam.pitch),V=mat(r,u,f,[2*cam.z/w,2*cam.z/h,.012],cam.t,[cam.px/w*2-1,1-cam.py/h*2]),k=sky(S.hour),d=k.dir,lr0=[d[2],0,-d[0]],l=Math.hypot(...lr0),lr=lr0.map(v=>v/l),lu=[d[1]*lr[2]-d[2]*lr[1],d[2]*lr[0]-d[0]*lr[2],d[0]*lr[1]-d[1]*lr[0]],L=mat(lr,lu,d,[1/12.5,1/12.5,.02],[4.3,4,-4],[0,0]);
 const items=[[M.world,0,0,0,1,0]];HOUSE.forEach((q,i)=>items.push([M.lids[i],q.x,q.y+S.lift[i]*2.7,q.z-S.lift[i]*.5,1,S.lift[i]*.3]));S.cats.forEach(c=>c.s>.02&&items.push([M.cats[c.k],c.x,c.y,c.z,c.s,c.r]));S.men.forEach((m,i)=>{items.push([M.men[i],m.x,m.y,m.z,1,m.r]);if(i<2)items.push([M.bags[i],m.x-.3*Math.cos(m.r),m.y,m.z+.3*Math.sin(m.r)+.02,1,m.r])});
 const go=u=>{for(const[m,x,y,z,s,a]of items){gl.uniform4f(u.T,x,y,z,s);gl.uniform1f(u.Y,a);gl.bindVertexArray(m.a);gl.drawArrays(gl.TRIANGLES,0,m.n)}};
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(dark.p);gl.uniformMatrix4fv(dark.u.L,false,L);go(dark.u);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...k.bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(main.p);const q=main.u;gl.uniformMatrix4fv(q.L,false,L);gl.uniformMatrix4fv(q.M,false,V);gl.uniform3fv(q.bg,k.bg);gl.uniform3fv(q.amb,k.amb);gl.uniform3fv(q.sun,k.sun);gl.uniform3fv(q.dir,d);gl.uniform3fv(q.pc,S.color);gl.uniform1f(q.night,k.night);gl.uniform1fv(q.P,S.paint);gl.uniform1fv(q.W,S.week);go(q);return k}
const project=(p,cam)=>{const[r,u]=axes(cam.yaw,cam.pitch),d=p.map((v,i)=>v-cam.t[i]);return[cam.px+dot(r,d)*cam.z,cam.py-dot(u,d)*cam.z]};
return{at,way,HOUSE,ok:true,draw,project,hex,cv}})();
