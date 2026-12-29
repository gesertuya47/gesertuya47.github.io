// Биеийн 3D загвар: хэмжээнээс (см) тооцож босгоно. Чирж эргүүлнэ. THREE (three.min.js) шаардлагатай.
// Тойрог, уртын хэмжээ оруулсан утгаар гарна. Цэгүүдийн өндрийг биеийн өндрийн дундаж харьцаагаар баримжаална.
window.Body3D=function(box,getM,onPick){
'use strict';
const T=THREE,PI=Math.PI,N=72,cv=document.createElement('canvas');
const gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}); // алдаа гарвал дуудсан тал 2D зураг үлдээнэ
gl.setPixelRatio(Math.min(devicePixelRatio||1,2));
cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Биеийн 3D загвар. Чирж эсвэл зүүн, баруун сумаар эргүүлнэ.');
cv.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';box.replaceChildren(cv);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,10,2000),root=new T.Group();sc.add(root);
sc.add(new T.HemisphereLight('#ffffff','#a9b0dc',1.9));const sun=new T.DirectionalLight('#ffffff',2);sun.position.set(-120,220,200);sc.add(sun);
const M={body:new T.MeshStandardMaterial({color:'#d8cfc6',roughness:.9}),shell:new T.MeshStandardMaterial({color:'#1f2fd8',roughness:.8,transparent:true,opacity:.62,side:T.DoubleSide}),
 skin:new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}),arm:new T.MeshStandardMaterial(window.HUN?{vertexColors:true,roughness:.78,transparent:true,side:T.DoubleSide}:{color:'#d8cfc6',roughness:.9,transparent:true}),red:new T.MeshBasicMaterial({color:'#d93312'}),dot:new T.MeshBasicMaterial({color:'#1f2fd8'}),white:new T.MeshBasicMaterial({color:'#ffffff'})};
// Туузан метр: 200 см хуваарьтай, уншилт нь оруулсан хэмжээтэй таарна
const TX=(()=>{const c=document.createElement('canvas');c.width=4096;c.height=64;const x=c.getContext('2d'),u=c.width/200;x.fillStyle='#ffd23c';x.fillRect(0,0,c.width,64);x.fillStyle='#14173a';x.font='700 26px Onest,sans-serif';x.textAlign='center';for(let i=0;i<=200;i++){x.fillRect(i*u-1,0,2,i%10?i%5?14:22:30);if(i%5===0&&i)x.fillText(i,i*u,56)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
const MT=new T.MeshBasicMaterial({map:TX,side:T.DoubleSide});
function tape(pts,close,val){const c=new T.CatmullRomCurve3(pts,close,'centripetal'),n=160,q=c.getSpacedPoints(n),P=[],U=[],I=[];
 for(let i=0;i<=n;i++){const a=q[close?(i-1+n)%n:Math.max(0,i-1)],b=q[close?(i+1)%n:Math.min(n,i+1)],t=b.clone().sub(a).normalize(),no=val.H?new T.Vector3(0,0,1):new T.Vector3(q[i].x,0,q[i].z+1).normalize(),w=t.cross(no).normalize().multiplyScalar(1.15);
  const o=q[i].clone().addScaledVector(no,.35);for(const k of[1,-1]){P.push(o.x+k*w.x,o.y+k*w.y,o.z+k*w.z);U.push(i/n*val.v/200,k>0?0:1)}if(i<n){const j=i*2;I.push(j,j+1,j+2,j+1,j+3,j+2)}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);const o=new T.Mesh(G,MT);o.userData.n=n;return o}
let tp=null,t0=0;
let g={},mode='m',sel='Tc',yaw=-.35,ty=-.35,view=[0,0],tv=[0,0],raf=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const hull=p=>{p=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=q=>{const r=[];for(const z of q){while(r.length>1&&c(r.at(-2),r.at(-1),z)<=0)r.pop();r.push(z)}r.pop();return r};return[...h(p),...h([...p].reverse())]};
const per=h=>h.reduce((s,p,i)=>{const q=h[(i+1)%h.length];return s+Math.hypot(p[0]-q[0],p[1]-q[1])},0);
// хоёр түлхүүр өндрийн хооронд гөлгөр шилжилт (монотон куб)
function curve(K,j){const x=K.map(k=>k[0]),y=K.map(k=>k[j]),n=x.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(y[i+1]-y[i])/(x[i+1]-x[i]);m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return t=>{t=Math.max(x[0],Math.min(x[n-1],t));let i=0;while(i<n-2&&t>x[i+1])i++;const h=x[i+1]-x[i],u=(t-x[i])/h;return y[i]*(1+2*u)*(1-u)**2+h*m[i]*u*(1-u)**2+y[i+1]*u*u*(3-2*u)+h*m[i+1]*u*u*(u-1)}}
function torso(v,Y,c,ex){ // c: цээж, бэлхүүс, өгзөгийн тойрог; ex: зузаан
 const bump=(x,y)=>['1','-1'].reduce((s,k)=>s+2.7*Math.exp(-((x-k*v.Zh/2)**2)/44-((y-Y.b)**2)/38),0);
 const mk=(C,k,y,z)=>{let b=C/7.4;for(let i=0;i<8;i++){const p=[];for(let t=0;t<N;t++){const a=t/N*2*PI,X=Math.sin(a)*b*k,co=Math.cos(a);p.push([X,co*b+(co>0?bump(X,y)*co:0)])}b*=C/per(hull(p))}return[y,b*k,b,z]};
 const s=v.Zm/2,K=[[Y.cr,...mk(c[2]*.93,1.5,Y.cr,-.5).slice(1)],mk(c[2],1.36,Y.h,-.9),mk(c[1],1.36,Y.w,.3),mk(c[0],1.4,Y.b,.2),[Y.u,Math.min(s-1.5,v.Oa/2-.6)+ex,9.4+ex,-.3],[Y.s-3,s-1.2+ex,7.6+ex,-1],[Y.s,s-2.2+ex,5.6+ex,-1.3],[Y.n-2,s*.56+ex,5.9+ex,-1.3],[Y.n,6.4+ex,6+ex,-1],[Y.n+3,5.5+ex,5.7+ex,-.4],[Y.n+12,5.3+ex,5.7+ex,.6]].filter((k,i,a)=>!i||k[0]>a[i-1][0]+.4);
 const A=curve(K,1),B=curve(K,2),Z=curve(K,3);
 const at=(y,t,o=0)=>{const x=Math.sin(t)*(A(y)+o),co=Math.cos(t);return new T.Vector3(x,y,Z(y)+co*(B(y)+o)+(co>0?bump(x,y)*co:0))};
 return{at,x:(X,y,back,o=.5)=>{const t=Math.asin(Math.max(-1,Math.min(1,X/(A(y)+o))));return at(y,back?PI-t:t,o)},
  ring:(y,o=.5)=>hull(Array.from({length:N},(_,i)=>{const p=at(y,i/N*2*PI,o);return[p.x,p.z]})).map(p=>new T.Vector3(p[0],y,p[1]))}}
/* Бодит хүн: hun.js дахь загварыг оруулсан хэмжээнд тааруулж хувиргана. Өндрийн түвшнүүд: шал, өвдөг, өгзөг, бэлхүүс, цээж, мөр, хүзүү, орой */
const HU=(()=>{const h=window.HUN;if(!h)return null;const b=atob(h.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);h.d=null;const n=h.n,t=h.t,p=new Int16Array(u.buffer,0,n*3),ix=new Uint16Array(u.buffer.slice(n*6,n*6+t*6)),c=u.subarray(n*6+t*6,n*9+t*6),w=u.subarray(n*9+t*6),P=new Float32Array(n*3),C=new Float32Array(n*3),W=new Float32Array(n);
 for(let i=0;i<n*3;i++){P[i]=p[i]/3000;C[i]=(c[i]/255)**2.2}for(let i=0;i<n;i++)W[i]=w[i]/255;const g=h.g,gb=atob(g.d),G=new Uint8Array(gb.length);for(let i=0;i<gb.length;i++)G[i]=gb.charCodeAt(i);g.d=null;
 const gar={n:g.n,t:g.t,P:Float32Array.from(new Int16Array(G.buffer,0,g.n*3),x=>x/3000),ix:new Uint16Array(G.buffer.slice(g.n*6,g.n*6+g.t*6)),W:Float32Array.from(G.subarray(g.n*6+g.t*6),x=>x/255)};return{n,t,a:h.a,P,C,W,ix,gar}})();
// y өндөрт огтолсон цэгүүд; arm: гар эсвэл их бие
function cuts(P,y,arm,S=HU){const {ix,W,t}=S,o=[];for(let i=0;i<t*3;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],ya=P[a*3+1],yb=P[b*3+1],yc=P[c*3+1];if((ya>y&&yb>y&&yc>y)||(ya<y&&yb<y&&yc<y))continue;if(arm===2?0:arm?!(W[a]>.5&&W[b]>.5&&W[c]>.5&&P[a*3]>0):!(W[a]<.35&&W[b]<.35&&W[c]<.35))continue;
 for(const[p,q]of[[a,b],[b,c],[c,a]]){const u=P[p*3+1],v=P[q*3+1];if((u<y)!==(v<y)){const k=(y-u)/(v-u);o.push([P[p*3]+(P[q*3]-P[p*3])*k,P[p*3+2]+(P[q*3+2]-P[p*3+2])*k])}}}return o}
const R0=HU&&{f:-8.287,k:-3.97,h:-1,w:1.45,b:2.68,s:4.05,n:4.55,t:6.877,ax:1.44,ay:3.684,ex:2.176,ey:1.622,ez:.238,wx:2.485,wy:-.25,wz:.795,ph:0,pw:0,pb:0,xs:1.68};
if(HU)for(const k of'hwb')R0['p'+k]=per(hull(cuts(HU.P,R0[k])));
function human(v,Y,H=HU,gl=1){const r=R0,c=v.H/(r.t-r.f),ym=curve([[r.f,0],[r.k,Y.k],[r.h,Y.h],[r.w,Y.w],[r.b,Y.b],[r.s,Y.s],[r.n,Y.n],[r.t,v.H]],1),fh=v.To/r.ph,fw=v.Tb/r.pw,fb=v.Tc/r.pb,fs=v.Zm/2/r.xs,
 K=[[r.f,c],[r.k,(c+fh)/2],[r.h,fh],[r.w,fw],[r.b,fb],[r.s-.25,fs],[r.n,c*.93],[r.n+.5,c*.97],[r.t,c]],sx=curve(K,1),sz=curve(K.map((k,i)=>i===5?[k[0],(fb+c)/2]:k),1),lat=(fb+c)/2*gl;
 // гарын тэнхлэг: мөр, тохой, бугуй
 const A=[r.ax*sx(r.ay),ym(r.ay),.198*sz(r.ay)],ac=Y.s+.4,sl=.96,eY=ac-v.Ut*sl,wY=eY-(v.Ug-v.Ut)*.97,ku=(A[1]-eY)/(r.ay-r.ey),kl=(eY-wY)/(r.ey-r.wy),dx=.27*(A[1]-eY),dw=.12*(eY-wY),hx=fh/c;
 const J=[A,[A[0]+dx,eY,A[2]+.3],[A[0]+dx+dw,wY,A[2]+3.6]],P=new Float32Array(H.n*3);
 for(let i=0;i<H.n;i++){const x=H.P[i*3],y=H.P[i*3+1],z=H.P[i*3+2],w=H.W[i];let X=x*sx(y),Yy=ym(y),Z=z*sz(y);
  if(w>0){const k=x<0?-1:1,q=Math.abs(x);let cx,cz,jx,jy,jz;if(y>r.ey){const t=(r.ay-y)/(r.ay-r.ey);cx=r.ax+(r.ex-r.ax)*t;cz=.198+(r.ez-.198)*t;jx=J[0][0]+(J[1][0]-J[0][0])*t;jz=J[0][2]+(J[1][2]-J[0][2])*t;jy=t<0?ym(y):J[0][1]-ku*(r.ay-y)}else{const t=(r.ey-y)/(r.ey-r.wy);cx=r.ex+(r.wx-r.ex)*t;cz=r.ez+(r.wz-r.ez)*t;jx=J[1][0]+(J[2][0]-J[1][0])*t;jz=J[1][2]+(J[2][2]-J[1][2])*t;jy=t>1?J[2][1]-c*(r.wy-y):J[1][1]-kl*(r.ey-y)}
   const u=w*w*(3-2*w);X+=((jx+(q-cx)*lat)*k-X)*u;Yy+=(jy-Yy)*u;Z+=(jz+(z-cz)*lat-Z)*u}
  P[i*3]=X;P[i*3+1]=Yy;P[i*3+2]=Z}
 // их биеийн огтлолын хүснэгт: өндөр бүрт 96 чиглэлийн радиус
 const D=96,y0=Math.floor(Y.h-12),y1=Math.ceil(Y.n+9),TB=[],cz=[];
 for(let y=y0;y<=y1;y++){const q=cuts(P,y+.01,0,H);let a=1e9,b=-1e9;for(const p of q){a=Math.min(a,p[1]);b=Math.max(b,p[1])}const z=(a+b)/2,R=new Float32Array(D),h=hull(q);
  for(let i=0;i<D;i++){const t=i/D*2*PI,dx=Math.sin(t),dz=Math.cos(t);let m=0;for(let j=0;j<h.length;j++){const p=h[j],g=h[(j+1)%h.length],ex=g[0]-p[0],ez=g[1]-p[1],de=dx*ez-dz*ex;if(Math.abs(de)<1e-9)continue;const s=(p[0]*ez-(p[1]-z)*ex)/de,u=(p[0]*dz-(p[1]-z)*dx)/de;if(s>0&&u>=-1e-6&&u<=1+1e-6)m=Math.max(m,s)}R[i]=m}TB.push(R);cz.push(z)}
 const sec=(F)=>{const at=(y,t,o=0)=>{const q=Math.max(0,Math.min(TB.length-1.001,y-y0)),i=q|0,k=q-i,g=((t/(2*PI)*D)%D+D)%D,j=g|0,e=g-j,m=(j+1)%D,R=a=>a[j]*(1-e)+a[m]*e,ra=(R(TB[i])*(1-k)+R(TB[i+1])*k)*(F?F(y):1)+o;return new T3(Math.sin(t)*ra,y,cz[i]*(1-k)+cz[i+1]*k+Math.cos(t)*ra)};
  const x=(X,y,back,o=.5)=>{const g=X<0?-1:1,q=Math.abs(X);let a=0,b=PI/2;for(let i=0;i<22;i++){const m=(a+b)/2;(at(y,back?PI-m:m,o).x<q)?a=m:b=m}return at(y,(back?PI-a:a)*g,o)};
  return{at,x,ring:(y,o=.5)=>hull(Array.from({length:N},(_,i)=>{const p=at(y,i/N*2*PI,o);return[p.x,p.z]})).map(p=>new T3(p[0],y,p[1]))}};
 const out=y=>{const q=cuts(P,y,true);let m=null;for(const p of q)if(!m||p[0]>m[0])m=p;return m?new T3(m[0],y,m[1]):null};
 const surf=(X,y,back,o=.5)=>{const q=cuts(P,y,2);let m=null;for(let i=0;i<q.length;i+=2){const a=q[i],b=q[i+1];if(!b||(a[0]<X)===(b[0]<X))continue;const z=a[1]+(b[1]-a[1])*(X-a[0])/(b[0]-a[0]);if(m===null||(back?z<m:z>m))m=z}return new T3(X,y,(m??0)+(back?-o:o))};
 return{P,J,sec,out,ac,surf}}
const T3=T.Vector3;
function loft(fn,y0,y1,n){const P=[],I=[];for(let j=0;j<=n;j++){const y=y0+(y1-y0)*j/n;for(let i=0;i<=N;i++){const p=fn(y,i/N*2*PI);P.push(p.x,p.y,p.z)}}for(let j=0;j<n;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,a+1,b,a+1,b+1,b)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();
 const no=G.attributes.normal;for(let j=0;j<=n;j++){const a=j*(N+1),b=a+N;const v=new T.Vector3(no.getX(a)+no.getX(b),no.getY(a)+no.getY(b),no.getZ(a)+no.getZ(b)).normalize();no.setXYZ(a,v.x,v.y,v.z);no.setXYZ(b,v.x,v.y,v.z)}return G}
const limb=(pts,rs,ex=0)=>{const c=new T.CatmullRomCurve3(pts),R=curve(rs.map((r,i)=>[i/(rs.length-1),r]),1),n=40,fr=c.computeFrenetFrames(n),P=[],I=[],S=24;
 for(let j=0;j<=n;j++){const p=c.getPoint(j/n),r=R(j/n)+ex;for(let i=0;i<=S;i++){const a=i/S*2*PI,q=p.clone().addScaledVector(fr.normals[j],Math.cos(a)*r).addScaledVector(fr.binormals[j],Math.sin(a)*r);P.push(q.x,q.y,q.z)}}
 for(let j=0;j<n;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;I.push(a,b,a+1,a+1,b,b+1)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();return G};
const line=(p,m,r=.42,close=false)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p,close,'centripetal'),Math.max(24,p.length*4),r,8,close),m);
const ball=(p,x,y,z,m)=>{const o=new T.Mesh(new T.SphereGeometry(1,28,20),m);o.position.copy(p);o.scale.set(x,y,z);return o};
function tag(s,p,c){const k=document.createElement('canvas');k.width=k.height=96;const x=k.getContext('2d');x.fillStyle=c;x.beginPath();x.arc(48,48,44,0,7);x.fill();x.fillStyle='#fff';x.font='700 '+(s.length>1?46:54)+'px Onest,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,48,51);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;const o=new T.Sprite(new T.SpriteMaterial({map:t}));o.position.copy(p);o.scale.set(5,5,1);return o}
const lerp=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);

function build(){
 root.traverse(o=>{o.geometry?.dispose();if(o.isSprite){o.material.map.dispose();o.material.dispose()}});root.clear();
 const v=getM(),w=.62*v.H,n=w+v.Ua*.97,Y={w,n,h:w-v.Zb,s:n-4.5,b:Math.max(w+7,n-v.Oc+1.8),k:.285*v.H};Y.u=Math.max(Y.b+2.5,n-(v.H/8+v.Tc/48)+5.5);Y.cr=Y.h-6;g.Y=Y;
 const hu=HU&&human(v,Y),B=hu?hu.sec():torso(v,Y,[v.Tc,v.Tb,v.To],0),body=new T.Group(),add=(p,geo,m)=>{const o=new T.Mesh(geo,m);p.add(o);return o};root.add(body);
 if(hu){const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(hu.P,3));G.setAttribute('color',new T.BufferAttribute(HU.C,3));G.setIndex(new T.BufferAttribute(HU.ix,1));G.computeVertexNormals();G.addGroup(0,HU.a*3,0);G.addGroup(HU.a*3,(HU.t-HU.a)*3,1);add(body,G,[M.arm,M.skin]);g.top=v.H}
 else{add(body,loft((y,t)=>B.at(y,t),Y.cr,n+12,90),M.body);const hc=Math.max(v.H-11,n+14);body.add(ball(new T.Vector3(0,hc,1.6),7.4,11,9,M.body));g.top=hc+11}
 const hx=B.at(Y.h,PI/2).x,tr=hx*.5,V=(x,y,z)=>new T.Vector3(x,y,z),sx=v.Zm/2-3.2,an=.2;
 const arm=k=>{if(hu){const[a,e,h]=hu.J.map(q=>V(k*q[0],q[1],q[2]));return{a,e,h,p:t=>a.clone().lerp(e,t/v.Ut)}}const a=V(k*(sx-1.2),Y.s-4,-1.2),dir=V(k*Math.sin(an),-Math.cos(an),0),p=t=>a.clone().addScaledVector(dir,t);const e=p(v.Ut-2),h=e.clone().add(V(k*.07*(v.Ug-v.Ut),-(v.Ug-v.Ut)*.97,3));return{a,e,h,p}};
 if(!hu)for(const k of[1,-1]){
  add(body,limb([V(k*tr,Y.h-1,-.6),V(k*tr*.95,(Y.cr+Y.k)/2,0),V(k*tr*.86,Y.k,.4),V(k*tr*.84,Y.k*.62,-.9),V(k*tr*.82,6,-1)],[tr*.93,tr*.86,5.6,5.3,3.4]),M.body);
  body.add(ball(V(k*tr*.86,3,4),4,3.2,10.5,M.body));
  const m=arm(k),am=k>0?M.arm:M.body;body.add(ball(m.a,4.4,4.3,4.4,am));add(body,limb([m.a,m.p(v.Ut*.5),m.e,m.e.clone().lerp(m.h,.5),m.h],[4.4,4.2,3.7,3.4,2.5]),am);body.add(ball(m.h.clone().add(V(k*.4,-6,1)),2.3,8,3.4,am))}
 // хэмжээний шугамууд
 const A=arm(1),out=(p,d)=>p.clone().add(V(d,0,0)),side=(y0,y1,X,back)=>lerp(y0,y1,18).map(y=>B.x(typeof X==='function'?X(y):X,y,back));
 const nx=B.at(n,PI/2).x*.92,z=v.Zh/2,fx=y=>y>Y.b?nx+(z-nx)*(n-y)/(n-Y.b):z,armL=(e)=>{if(hu){const o=[V(v.Zm/2-.3,hu.ac,-.6)],to=e?hu.J[2][1]:hu.J[1][1];for(let y=hu.ac-3.5;y>to+1;y-=3){const q=hu.out(y);if(q)o.push(out(q,.6))}const q=hu.out(to);if(q)o.push(out(q,.5));return o}const p=[V(v.Zm/2,Y.s,-1),out(A.p(6),4.8),out(A.p(v.Ut*.55),4.6),out(A.e,4.1)];return e?[...p,out(A.e.clone().lerp(A.h,.5),3.8),out(A.h,2.9)]:p};
 const bk=side(n,Y.h,y=>nx+(7.5-nx)*Math.min(1,(n-y)/10),true),be=bk.at(-1);
 g.L={H:[V(-v.Zm/2-22,0,0),V(-v.Zm/2-22,g.top,0)],Tc:B.ring(Y.b),Tb:B.ring(w),To:B.ring(Y.h),Ua:side(n,w,0,true),Ue:side(n,w,fx),Ud:[...bk,V(be.x,Y.k,be.z)],Ut:armL(0),Ug:armL(1),Oc:side(n,Y.b,fx),Zb:lerp(w,Y.h,12).map(y=>B.at(y,PI/2,.5)),
  Zm:lerp(1,-1,20).map(t=>{const p=B.x(t*(v.Zm/2-(hu?2.2:3.4)),Y.s-.4,true,.7);return p}),Oa:lerp(1,-1,20).map(t=>hu?hu.surf(t*(v.Oa/2-.3),Y.u+1,true):B.x(t*(v.Oa/2-1),Y.u+1,true)),Zh:[B.x(-z,Y.b,false,1),B.x(z,Y.b,false,1)]};
 g.L.Zm[0]=V(v.Zm/2,Y.s+.4,-2);g.L.Zm[20]=V(-v.Zm/2,Y.s+.4,-2);
 g.P=[B.x(0,n,true),B.at(n,PI/2,.5),B.x(0,n-5.5,false),V(v.Zm/2-.6,Y.s+1.2,-1),B.x(z,Y.b,false,.6),...[false,true].map(b=>hu?hu.surf(v.Oa/2-.4,Y.u+.5,b):B.x(v.Oa/2-1.6,Y.u+.5,b)),B.x(tr*.95,Y.h,true),B.at(w,PI/2,.5),hu?hu.surf(tr*1.35,Y.k,false):V(tr*.86,Y.k,6.4),B.x(7.5,Y.u+1.5,true)];
 // эсгүүрээс гарах хувцас
 const f=v.fin,ga=hu&&human({...v,Tc:f.c,Tb:f.w,To:f.h,Zm:v.Zm+1.2},Y,HU.gar,1.22),S=hu?ga.sec():torso(v,Y,[f.c,f.w,f.h],.9),sh=new T.Group();if(ga){const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(ga.P,3));G.setIndex(new T.BufferAttribute(HU.gar.ix,1));G.computeVertexNormals();const p=ga.P,m=G.attributes.normal.array;for(let i=0;i<p.length;i++)p[i]+=m[i]*.45;add(sh,G,M.shell).renderOrder=2}else add(sh,loft((y,t)=>S.at(y,t),Y.h,n-.8,70),M.shell).renderOrder=2;
 for(const k of[1,-1]){const m=arm(k);if(!ga)add(sh,limb([m.a.clone().add(V(-k*.6,1.2,0)),m.p(v.Ut*.5),m.e,m.e.clone().lerp(m.h,.5),m.h],[5.4,5.4,5,4.7,4.3],.5),M.shell).renderOrder=2;
  const ln=(p,c,r)=>sh.add(line(p,c,r));ln(lerp(Y.u-2,Y.h,20).map(y=>S.at(y,k*PI/2,.6)),M.white,.22);
  ln(lerp(Y.s+1.6,Y.b,16).map((y,i)=>S.x(k*(nx+4.5+(z-nx-4.5)*i/16),y,false,.65)),M.red,.3);
  ln(lerp(Y.b-2,w-10,16).map(y=>S.x(k*z,y,false,.65)),M.red,.3);ln(lerp(Y.b-2,w-13,16).map(y=>S.x(k*v.rx,y,true,.65)),M.red,.3)}
 for(const b of[0,1])sh.add(line(lerp(n-(b?1:7),Y.h,30).map(y=>S.x(0,y,!!b,.6)),M.white,.22));
 for(const y of[Y.b,w])sh.add(line(S.ring(y,.6),M.white,.16,true));
 g.sh=sh;g.mk=new T.Group();root.add(sh,g.mk);marks()}
const FACE={H:-.2,Tc:-.35,Tb:-.35,To:-.35,Ua:PI-.25,Ue:-.35,Ud:PI+.3,Ut:-.6,Ug:-.6,Oc:-.35,Zb:-1.1,Zm:PI-.15,Oa:PI-.15,Zh:-.12},PF=[PI-.2,-.7,-.1,-.5,-.35,-.35,PI+.3,PI+.4,-1.2,-.3,PI+.3];
function marks(){const Y=g.Y;if(!Y)return;g.mk.traverse(o=>{o.geometry?.dispose();if(o.isSprite){o.material.map.dispose();o.material.dispose()}});g.mk.clear();g.sh.visible=mode==='g';tp=null;const zb=mode==='m'&&sel==='Zb';M.arm.opacity=zb?.18:1;M.arm.depthWrite=!zb;let full=false;
 if(mode==='m'&&g.L[sel]){const p=g.L[sel],ring=['Tc','Tb','To'].includes(sel);let q=p;if(ring){const f=p.reduce((b,z,i)=>z.z>p[b].z?i:b,0);q=[...p.slice(f),...p.slice(0,f)];q=[q[0],...q.slice(1).reverse()]}tp=tape(q,ring,{v:getM()[sel]||60,H:sel==='H'});tp.geometry.setDrawRange(0,0);t0=0;g.mk.add(tp);for(const z of ring?[q[0]]:[p[0],p.at(-1)])g.mk.add(ball(z,1,1,1,M.red));full=['H','Ud','Ug','Ut'].includes(sel)}
 if(mode==='p')g.P.forEach((p,i)=>{g.mk.add(ball(p,1.2,1.2,1.2,sel===i?M.red:M.dot));const s=tag(quiz?'?':String(i+1),p.clone().add(p.clone().setY(0).normalize().multiplyScalar(2.6)).add(new T.Vector3(0,3,0)),sel===i?'#d93312':'#1f2fd8');g.mk.add(s);if(i===9&&sel===9)full=true});
 tv=full?[-2,g.top+3]:[Y.h-(mode==='m'&&(sel==='To'||sel==='Zb')?34:9),g.top+1];if(quiz)tv=[Y.k-6,g.top+1];if(!view[1])view=[...tv];go()}
let quiz=false;
function go(){if(!raf)raf=requestAnimationFrame(tick)}
function tick(){raf=0;const s=calm?1:.16;yaw+=(ty-yaw)*s;view=view.map((v,i)=>v+(tv[i]-v)*s);const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
 if(gl.domElement.width!==Math.round(w*gl.getPixelRatio())||gl.domElement.height!==Math.round(h*gl.getPixelRatio()))gl.setSize(w,h,false);
 cam.aspect=w/h;const H=view[1]-view[0],t=Math.tan(cam.fov*PI/360),d=Math.max(H/2/t,46/t/cam.aspect)+18,y=(view[0]+view[1])/2;cam.position.set(0,y+H*.06,d);cam.lookAt(0,y,0);cam.updateProjectionMatrix();if(tp){const now=performance.now();if(!t0)t0=now+(calm?-9e3:350);const k=Math.max(0,Math.min(1,(now-t0)/1500)),e=k*k*(3-2*k);tp.geometry.setDrawRange(0,Math.round(e*tp.userData.n)*6);if(k<1)go();else tp=null}root.rotation.y=yaw;gl.render(sc,cam);
 if(Math.abs(ty-yaw)>.002||Math.abs(tv[0]-view[0])+Math.abs(tv[1]-view[1])>.05)go()}
const near=(a)=>{while(a-yaw>PI)a-=2*PI;while(a-yaw<-PI)a+=2*PI;return a};
let d=null;cv.onpointerdown=e=>{d={x:e.clientX,y0:ty,m:0};try{cv.setPointerCapture(e.pointerId)}catch{}};
cv.onpointermove=e=>{if(d){const k=e.clientX-d.x;d.m=Math.max(d.m,Math.abs(k));ty=d.y0+k*.011;yaw=ty;go()}};
cv.onpointercancel=()=>d=null;
cv.onpointerup=e=>{const c=d;d=null;if(!c||c.m>6||mode!=='p')return;const r=cv.getBoundingClientRect(),n=new T.Vector3(cam.position.x,0,cam.position.z).normalize();root.updateMatrixWorld();let best=-1,bd=30;
 g.P.forEach((p,i)=>{const q=p.clone().applyMatrix4(root.matrixWorld);if(q.x*n.x+q.z*n.z<-2.5)return;q.project(cam);const D=Math.hypot((q.x+1)/2*r.width+r.left-e.clientX,(1-q.y)/2*r.height+r.top-e.clientY-8);if(D<bd){bd=D;best=i}});if(best>=0)onPick(best)};
cv.onkeydown=e=>{const k={ArrowLeft:-.35,ArrowRight:.35}[e.key];if(k){ty+=k;go();e.preventDefault()}};
const ro=new ResizeObserver(go);ro.observe(box);build();
return{build,turn:a=>{ty=near(a);go()},mode(m){mode=m;sel=m==='m'?'Tc':-1;quiz=false;ty=near(-.35);marks()},quiz(on){quiz=on;sel=-1;marks()},show(k,turn=true){sel=k;if(turn)ty=near(mode==='p'?PF[k]:FACE[k]);marks()}};
};
