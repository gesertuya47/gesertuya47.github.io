// Нүүр хуудасны 3D гэр: чирж эргүүлнэ, товчоор задарч, эргээд угсрагдана.
// Загварын хэсгүүд нь /ger-3d/ хуудсынхтай адил. index.html хуудас ачаалагдаж дууссаны дараа дуудна.
// Газар дээр нь: <div id="ger"><img> <div id="gerNer"></div></div>, товч: #gerBtn
// Дуу: файлгүй, хөтөч өөрөө үүсгэнэ. Зөвхөн хүн товч дарахад гарна. open=1 задлах, 0 угсрах; dur нь хөдөлгөөний секунд.
window.gerDuu=function(ac,out,t,open,dur){
'use strict';
const n=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
const env=(at,a,peak,len)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(peak,at+a);g.gain.exponentialRampToValueAtTime(.0001,at+len);g.connect(out);return g};
const noise=(at,len,a,peak,type,f0,f1,q)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=n;s.loop=true;f.type=type;f.Q.value=q;
  f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+len);s.connect(f).connect(env(at,a,peak,len));s.start(at,Math.random()*.5);s.stop(at+len)};
const tone=(at,f,len,peak,drop)=>{const o=ac.createOscillator();o.type='triangle';o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*drop,at+len);o.connect(env(at,.003,peak,len));o.start(at);o.stop(at+len)};
const felt=(at,len,p)=>noise(at,len,len*.4,p,'bandpass',open?350:1100,open?1100:350,.7);   // эсгий сэвэлзэх
const wood=(at,f,p)=>{tone(at,f,.11,p,.8);noise(at,.035,.002,p*.7,'bandpass',f*2.6,f*2,2)}; // мод тогших
const thud=(at,p)=>{tone(at,150,.28,p,.45);noise(at,.14,.004,p*.5,'lowpass',500,120,.7)};    // бүрээс буух
if(open){
  felt(t,.75*dur/1.7,.5);wood(t+.13*dur,620,.3);
  for(let i=0;i<9;i++)wood(t+(.24+i*.035)*dur,760+i*55,.12+.01*i);                            // унь дараалан
  felt(t+.42*dur,.75,.4);wood(t+.58*dur,330,.35);wood(t+.9*dur,420,.2);
}else{
  wood(t+.42*dur,330,.4);felt(t+.1*dur,.75,.4);
  for(let i=0;i<9;i++)wood(t+(.45+i*.035)*dur,1200-i*55,.2-.01*i);
  wood(t+.86*dur,620,.3);felt(t+.5*dur,.45*dur,.35);thud(t+.97*dur,.7);
}};
window.gerNuur=function(){
'use strict';
const T=THREE,PI=Math.PI,R=3,H=1.7,GAP=.185,SEG=96,box=document.getElementById('ger'),btn=document.getElementById('gerBtn'),ner=document.getElementById('gerNer'),
  calm=matchMedia('(prefers-reduced-motion:reduce)').matches,YAW=-.5,PITCH=.24,DUR=1.7;
let ac,out; // дууны хэсэг анхны товч даралтаар нээгдэнэ
function duu(open){try{
  ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
  if(out){out.gain.setTargetAtTime(0,ac.currentTime,.03)}out=ac.createGain();out.gain.value=.6;out.connect(ac.destination);
  gerDuu(ac,out,ac.currentTime+.02,open,calm?.6:DUR)}catch(e){}}
const cv=document.createElement('canvas');let gl;
try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){return} // 3D ажиллахгүй бол зураг нь үлдэнэ
cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Монгол гэрийн 3D загвар. Чирж эсвэл сумтай товчоор эргүүлнэ.');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.5,100);
scene.add(new T.HemisphereLight('#ffffff','#9aa6e8',2.1));
const sun=new T.DirectionalLight('#fff1d6',2.6);sun.position.set(-7,13,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-8,right:8,top:9,bottom:-8,near:1,far:35});sun.shadow.normalBias=.04;scene.add(sun);
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;

const G={};for(const k of ['toono','uni','hana','bagana','haalga','deever','zuuh','tuurga1','tuurga2']){G[k]=new T.Group();scene.add(G[k])}
const mat=(k,color,o={})=>new T.MeshStandardMaterial({color,roughness:.85,...o});
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
// олон жижиг хэлбэрийг нэг болгоно, утсанд хөнгөн
function merge(list){
  const pos=[],nor=[],idx=[];let b=0;
  for(const g of list){pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);
    for(const i of g.index.array)idx.push(i+b);b+=g.attributes.position.count}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return g;
}
const at=(r,a,y)=>new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r);
const tube=(pts,r,n=6,m=6)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,m);
const pic=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t};
// алхан хээ
const alkhan=(c,x,y,u)=>{c.beginPath();[[0,4],[0,0],[5,0],[5,3],[2.5,3],[2.5,2],[3.7,2],[3.7,1.1],[1.2,1.1],[1.2,4],[6.2,4],[6.2,4]].forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](x+a*u,y+b*u));c.stroke()};


// Шал, газрын сүүдэр
{const g=add(scene,new T.CircleGeometry(14,48),new T.ShadowMaterial({color:'#050a40',opacity:.45}));g.rotation.x=-PI/2;g.castShadow=false;
add(scene,new T.CylinderGeometry(3.2,3.25,.08,64),mat(0,'#b98a54'),0,.04)}

// Хана: хоёр зүг рүү налсан модон тор
{
const list=[],N=46,D=.5;
for(const dir of [1,-1])for(let i=0;i<N;i++){
  const a0=i/N*2*PI,pts=[];
  for(let j=0;j<=16;j++){const a=a0+dir*D*j/16,w=((a%(2*PI))+2*PI)%(2*PI);
    if(w>GAP&&w<2*PI-GAP)pts.push(at(R+dir*.022,a,.1+(H-.1)*j/16))}
  if(pts.length>2)list.push(tube(pts,.026,8,5));
}
add(G.hana,merge(list),mat('hana','#c9773a'));
}
// Унь
{
const list=[];
for(let i=0;i<64;i++){const a=(i+.5)/64*2*PI;list.push(tube([at(R+.05,a,1.66),at(1.9,a,2.16),at(.8,a,2.62)],.032,3,6))}
add(G.uni,merge(list),mat('uni','#dd4f1f'));
const tip=[];for(let i=0;i<64;i++){const a=(i+.5)/64*2*PI;tip.push(tube([at(1.3,a,2.413),at(1.15,a,2.474),at(1,a,2.536)],.037,2,6))}
add(G.uni,merge(tip),mat('uni','#1d64b8'));
}
// Тооно
{
const wood=mat('toono','#e2581f'),blue=mat('toono','#1d64b8');
const ring=(r,t,y,m)=>{const o=add(G.toono,new T.TorusGeometry(r,t,8,48),m,0,y);o.rotation.x=PI/2;return o};
ring(.8,.085,2.64,wood);ring(.8,.05,2.72,blue);ring(.4,.035,2.84,wood);
const sp=[];for(let i=0;i<8;i++){const a=(i+.5)*PI/4;sp.push(tube([at(.8,a,2.7),at(.4,a,2.84),at(0,a,2.9)],.035,8,6))}
add(G.toono,merge(sp),wood);add(G.toono,new T.CylinderGeometry(.11,.11,.1,16),blue,0,2.9);
}
// Багана
{
const wood=mat('bagana','#e2581f'),blue=mat('bagana','#1d64b8'),gold=mat('bagana','#f4b92f');
for(const x of [-.72,.72]){
  add(G.bagana,new T.CylinderGeometry(.065,.075,2.4,8),wood,x,1.3);
  add(G.bagana,new T.BoxGeometry(.26,.1,.26),blue,x,.13);
  add(G.bagana,new T.CylinderGeometry(.09,.09,.12,8),gold,x,.95);add(G.bagana,new T.CylinderGeometry(.09,.09,.12,8),blue,x,1.6);
  const top=add(G.bagana,tube([[-.34,2.56],[-.2,2.45],[0,2.4],[.2,2.45],[.34,2.56]].map(([z,y])=>new T.Vector3(0,y,z)),.06,12,8),blue,x);
}
}
// Зуух, яндан
{
const iron=mat('zuuh','#4a5563',{roughness:.6}),fire=mat('zuuh','#ff8a2a');
add(G.zuuh,new T.BoxGeometry(.56,.5,.72),iron,0,.45,.28);add(G.zuuh,new T.BoxGeometry(.64,.05,.8),iron,0,.72,.28);
for(const x of [-.22,.22])for(const z of [-.02,.58])add(G.zuuh,new T.BoxGeometry(.06,.16,.06),iron,x,.14,z);
add(G.zuuh,new T.BoxGeometry(.26,.2,.02),fire,0,.46,.65);
add(G.zuuh,new T.CylinderGeometry(.065,.065,2.7,14),iron,0,2.05,.57);add(G.zuuh,new T.CylinderGeometry(.13,.13,.05,14),iron,0,3.42,.57);
add(G.zuuh,new T.CylinderGeometry(.24,.17,.16,20),iron,0,.82,.16);
}
// Хаалга: хүрээ, гадагш онгойдог хавтас
const leaf=new T.Group();
{
const red=mat('haalga','#c93a17'),z=R+.06;
for(const x of [-.52,.52])add(G.haalga,new T.BoxGeometry(.13,1.62,.26),red,x,.86,z);
add(G.haalga,new T.BoxGeometry(1.17,.13,.26),red,0,1.62,z);add(G.haalga,new T.BoxGeometry(1.17,.1,.26),red,0,.1,z);
const face=pic(256,416,c=>{
  c.fillStyle='#e8641f';c.fillRect(0,0,256,416);c.lineWidth=8;c.strokeStyle='#ffc83d';c.strokeRect(16,16,224,384);
  c.fillStyle='#1d64b8';c.fillRect(38,40,180,150);c.fillRect(38,226,180,150);
  c.lineWidth=9;c.strokeStyle='#ffc83d';c.lineJoin='round';
  for(const y of [115,301]){for(const r of [22,46]){c.beginPath();c.moveTo(128,y-r);c.lineTo(128+r*1.35,y);c.lineTo(128,y+r);c.lineTo(128-r*1.35,y);c.closePath();c.stroke()}}
});
const wood=mat('haalga','#e8641f'),front=mat('haalga','#ffffff',{map:face});
leaf.position.set(-.455,0,z+.07);G.haalga.add(leaf);
add(leaf,new T.BoxGeometry(.9,1.4,.07),[wood,wood,wood,wood,front,front],.45,.85);
add(leaf,new T.SphereGeometry(.04,12,8),mat('haalga','#ffe08a'),.82,.86,.06);
}
// Туурга: хоёр тал болж салдаг
{
const cloth=pic(256,256,c=>{c.fillStyle='#fbf8ef';c.fillRect(0,0,256,256);c.fillStyle='#1d64b8';c.fillRect(0,196,256,60);
  c.strokeStyle='#fff';c.lineWidth=6;for(let i=0;i<4;i++)alkhan(c,6+i*64,206,9.4)});
cloth.repeat.x=7;
const felt=mat(0,'#ffffff',{map:cloth,side:T.DoubleSide,roughness:1}),rope=mat(0,'#b98a54',{side:T.DoubleSide});
[G.tuurga1,G.tuurga2].forEach((g,i)=>{for(const [r,h,y,m] of [[R+.1,H-.06,.08+(H-.06)/2,felt],[R+.125,.05,.75,rope],[R+.125,.05,1.25,rope]])
  add(g,new T.CylinderGeometry(r,r,h,48,1,true,i?PI:GAP,PI-GAP),m,0,y)});
}
// Дээвэр
{
const cloth=pic(256,512,c=>{c.fillStyle='#fffdf6';c.fillRect(0,0,256,512);c.fillStyle='#1d64b8';c.fillRect(0,452,256,60);c.fillRect(0,0,256,46);
  c.strokeStyle='#fff';c.lineWidth=6;for(let i=0;i<4;i++)alkhan(c,6+i*64,462,9.4);
  c.strokeStyle='#d9e2ea';c.lineWidth=4;c.beginPath();c.moveTo(2,46);c.lineTo(2,452);c.stroke()});
cloth.repeat.x=14;
const felt=mat('deever','#ffffff',{map:cloth,side:T.DoubleSide,roughness:1}),edge=mat('deever','#f4efe0');
const p=[];for(let i=0;i<=10;i++){const t=i/10;p.push(new T.Vector2(3.24-2.36*t,1.64+1.09*t+.1*Math.sin(t*PI)))}
add(G.deever,new T.LatheGeometry(p,SEG),felt);
for(const [r,y] of [[3.24,1.64],[.88,2.73]])add(G.deever,new T.TorusGeometry(r,.035,6,80),edge,0,y).rotation.x=PI/2;
}


// Хэсэг бүр хэзээ [эхлэх, дуусах], хаашаа хөдлөх
const MOVE={deever:[0,.55,0,3.4,0],toono:[.12,.6,0,1.65,0],uni:[.22,.7,0,.9,0],tuurga1:[.4,.9,1.5,0,0],tuurga2:[.4,.9,-1.5,0,0],haalga:[.55,1,0,0,1.5]};
// Нэрсийн байрлал: бүлэг, өндөр, төвөөс зай, дэлгэцийн аль талд
const NER=[['deever','Дээвэр',2.2,2.2,1],['toono','Тооно',2.75,.8,-1],['uni','Унь',2.05,2.1,1],['hana','Хана',1.35,2.9,-1],['tuurga','Туурга',.9,3.1,1],['haalga','Хаалга',.75,0,0]]
  .map(([k,t,y,r,side])=>{const b=document.createElement('span');b.textContent=t;ner.append(b);return{k,b,y,r,side}});
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let e=0,want=0,yaw=YAW,toYaw=YAW,pitch=PITCH,toPitch=PITCH,W=1,HT=1,drag=null,auto=!calm,t0=0,last=0,raf=0,seen=true,shown=false;
const p3=new T.Vector3();
function pose(){
  for(const k in MOVE){const [a,b,x,y,z]=MOVE[k],m=smooth(a,b,e);G[k].position.set(x*m,y*m,z*m)}
  leaf.rotation.y=-smooth(.6,1,e)*1.1;
  const m=smooth(0,.5,e),top=3.5+2.6*m,wide=3.45+1.45*m,k=Math.tan(cam.fov*PI/360),asp=W/HT;
  const d=Math.max((top/2+.45+.5*m)/k,wide/(k*asp))+2.6,y=top/2-.12-.3*m;
  cam.aspect=asp;cam.updateProjectionMatrix();
  cam.position.set(Math.sin(yaw)*Math.cos(pitch)*d,y+Math.sin(pitch)*d,Math.cos(yaw)*Math.cos(pitch)*d);cam.lookAt(0,y,0);cam.updateMatrixWorld();
  const o=smooth(.8,1,e);ner.style.opacity=o;ner.style.visibility=o?'visible':'hidden';
  if(o)for(const n of NER){
    let g=G[n.k],s=n.side;
    if(n.k==='tuurga')g=Math.cos(yaw)>=0?G.tuurga1:G.tuurga2;
    p3.set(Math.cos(yaw)*n.r*s,n.y,-Math.sin(yaw)*n.r*s).add(g.position);
    if(n.k==='haalga')p3.z+=R;
    p3.project(cam);
    const w=n.b.offsetWidth/2+4,x=Math.min(W-w,Math.max(w,(p3.x+1)/2*W));
    n.b.style.transform=`translate(${x}px,${(1-p3.y)/2*HT}px) translate(-50%,-50%)`;
    n.b.style.opacity=n.k==='haalga'&&Math.cos(yaw)<.1?0:1;
  }
}
function size(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;W=w;HT=h;gl.setPixelRatio(Math.min(2,devicePixelRatio));gl.setSize(W,HT,false);wake()}
function label(){btn.textContent=want?'Угсрах':'Задлах';btn.setAttribute('aria-pressed',!!want)}
// Хүн хүрэх хүртэл өөрөө 2 удаа задарч угсрагдаад зогсоно (батарей хэмнэнэ)
function demo(t){const c=t%11;const w=t<22&&c>1.6&&c<7?1:0;if(w!==want){want=w;label()}
  toYaw=YAW+Math.sin(t/22*2*PI)*.75;if(t>=22){auto=false;toYaw=YAW}}
function tick(now){
  raf=0;if(!seen||document.hidden)return;
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(auto){t0+=dt;demo(t0)}
  if(calm){e=want;yaw=toYaw;pitch=toPitch}
  else{e+=Math.sign(want-e)*Math.min(Math.abs(want-e),dt/DUR);const f=1-Math.exp(-dt*(drag?28:5));yaw+=(toYaw-yaw)*f;pitch+=(toPitch-pitch)*f}
  pose();gl.render(scene,cam);
  if(!shown){shown=true;box.classList.add('on')}
  if(auto||e!==want||Math.abs(toYaw-yaw)+Math.abs(toPitch-pitch)>.001)raf=requestAnimationFrame(tick);
}
function wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
const turn=(dx,dy)=>{auto=false;toYaw-=dx;toPitch=Math.min(.9,Math.max(.06,toPitch+dy));wake()};
// Хажуу тийш чирвэл эргэнэ, дээш доош чирвэл хуудас гүйнэ (touch-action:pan-y)
cv.onpointerdown=v=>{if(v.button)return;drag={id:v.pointerId,x:v.clientX,y:v.clientY};cv.setPointerCapture(v.pointerId)};
cv.onpointermove=v=>{if(!drag||v.pointerId!==drag.id)return;turn((v.clientX-drag.x)*.011,v.pointerType==='mouse'?(v.clientY-drag.y)*.006:0);drag.x=v.clientX;drag.y=v.clientY};
cv.onpointerup=cv.onpointercancel=()=>{drag=null;wake()};
cv.onkeydown=v=>{const m={ArrowLeft:.25,ArrowRight:-.25}[v.key];if(m){v.preventDefault();turn(m,0)}};
btn.onclick=()=>{auto=false;want=want?0:1;label();duu(want);wake()};
box.prepend(cv);btn.hidden=false;label();
new IntersectionObserver(([v])=>{seen=v.isIntersecting;if(seen)wake()}).observe(box);
document.addEventListener('visibilitychange',wake);
new ResizeObserver(size).observe(box);size();
return{set(o){auto=false;if('e' in o)e=want=o.e;if('yaw' in o)yaw=toYaw=o.yaw;pose();gl.render(scene,cam)}};
};
