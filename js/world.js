const V=THREE.Vector3,R=3,cv=document.getElementById('gl');
const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.1,100),globe=new THREE.Group();scene.add(globe);
const flat=o=>new THREE.MeshBasicMaterial(o),ball=new THREE.SphereGeometry(1,24,18);
function mesh(mat,sx,sy,sz,x=0,y=0,z=0,parent){const m=new THREE.Mesh(ball,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);parent.add(m);return m}
// планета: плоская заливка и тёмный контур, без реалистичного света
const tex=document.createElement('canvas');tex.width=1024;tex.height=512;const tg=tex.getContext('2d');
const texture=new THREE.CanvasTexture(tex);
globe.add(new THREE.Mesh(new THREE.SphereGeometry(R,96,64),flat({map:texture})));
globe.add(new THREE.Mesh(new THREE.SphereGeometry(R*1.025,64,48),flat({color:0x141748,side:THREE.BackSide})));
scene.add(new THREE.Mesh(new THREE.SphereGeometry(R*1.12,64,48),flat({color:0x8fb4ff,side:THREE.BackSide,transparent:true,opacity:.18})));
const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});
let net,water=null,drawId=0;
// развёртка: для каждой строки каждого лепестка берём его левый и правый край
function readNet(img){const w=img.width,h=img.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(img,0,0);
 const d=g.getImageData(0,0,w,h).data,on=(x,y)=>d[(y*w+x)*4+3]>127,cols=[],rows=[];
 for(let x=0;x<w;x++)for(let y=0;y<h;y+=2)if(on(x,y)){cols.push(x);break}
 for(let y=0;y<h;y++)if(cols.some(x=>on(x,y)))rows.push(y);
 const gores=[];cols.forEach((x,i)=>{if(x!==cols[i-1]+1)gores.push([x,x]);else gores[gores.length-1][1]=x});
 const top=rows[0],bot=rows[rows.length-1];
 return{w,h,gores:gores.map(([a,b])=>Array.from({length:512},(_,v)=>{const y=Math.round(top+(v+.5)/512*(bot-top));let l=a,r=b;while(l<b&&!on(l,y))l++;while(r>l&&!on(r,y))r--;return[l/w,(r+1)/w,y/h]}))}}
function wrap(img){const out=document.createElement('canvas');out.width=1024;out.height=512;const g=out.getContext('2d');const n=net.gores.length,gw=1024/n;
 net.gores.forEach((rows,i)=>rows.forEach(([l,r,y],v)=>g.drawImage(img,l*img.width,y*img.height,Math.max(1,(r-l)*img.width),1,i*gw,v,gw+.6,1)));return out}
async function paint(){const id=++drawId,p=planet();try{net=net||readNet(await load('assets/planet/template.png'));
 const names=Object.keys(LAYERS),layers=await Promise.all(names.map(async l=>wrap(await load(`assets/planet/${l}/${p.skin[l]}.png`).catch(()=>load(`assets/planet/${l}/base.png`)))));
 if(id!==drawId)return;tg.clearRect(0,0,1024,512);layers.forEach(c=>tg.drawImage(c,0,0));texture.needsUpdate=true;
 water=layers[2].getContext('2d').getImageData(0,0,1024,512).data}catch(e){news('Откройте игру через сервер или GitHub Pages: так картинки не читаются')}}
function wet(p){if(!water)return false;let u=Math.atan2(p.z,-p.x)/(2*Math.PI);u=(u+1)%1;const v=Math.acos(Math.max(-1,Math.min(1,p.y)))/Math.PI;return water[((Math.min(511,v*512|0))*1024+(u*1024|0))*4+3]>127}
const randomDir=()=>{const y=Math.random()*2-1,a=Math.random()*2*Math.PI,r=Math.sqrt(1-y*y);return new V(r*Math.cos(a),y,r*Math.sin(a))};
const land=()=>{let p,i=0;do p=randomDir();while(wet(p)&&i++<200);return p};
const emo={};function sprite(e){if(!emo[e]){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(32,32,31,0,7);g.fill();g.font='38px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(e,32,35);emo[e]=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false})}return emo[e]}
let folk=[],follow=null;
function makeBody(r){const root=new THREE.Group(),body=new THREE.Group();root.add(body);body.position.y=.27;
 const t=new THREE.CanvasTexture(skinCanvas(r,256,128));
 mesh(flat({map:t}),.2,.2,.19,0,0,0,body);const line=flat({color:0x2a2c45,side:THREE.BackSide});mesh(line,.222,.222,.212,0,0,0,body);
 const eye=flat({color:r.eyes});[-.07,.07].forEach(x=>mesh(eye,.022,.062,.02,x,.03,.185,body));
 const legs=[r.left,r.right].map((c,i)=>{const x=i?.14:-.14,m=mesh(flat({color:c}),.085,.055,.115,x,.055,.02,root);mesh(line,1.18,1.2,1.15,0,0,0,m);return m});
 const bubble=new THREE.Sprite(sprite('🙂'));bubble.position.y=.72;bubble.scale.set(.3,.3,1);bubble.visible=false;root.add(bubble);
 root.scale.setScalar(1.15);return{root,body,legs,bubble}}
function populate(){folk.forEach(f=>globe.remove(f.root));follow=null;folk=planet().residents.map(r=>{const f={r,...makeBody(r),p:land(),to:land(),dir:new V(1,0,0),act:'walk',t:2+Math.random()*4,say:1,step:0,mate:null};f.root.userData.f=f;globe.add(f.root);return f})}
function news(s){document.getElementById('news').textContent=s}
function say(f,e,s=2){f.bubble.material=sprite(e);f.bubble.visible=true;f.say=s}
function together(a,b){const [e,text]=rnd(a.r.traits.joy>6?[['🎵','танцуют'],['🤸','прыгают вместе'],['💬','болтают']]:a.r.traits.active>6?[['🏃','играют в догонялки'],['💬','болтают']]:[['💬','болтают'],['💛','обнимаются'],['🌼','разглядывают цветок']]);
 [a,b].forEach(f=>{f.act=e;f.t=5;f.mate=f===a?b:a;say(f,e,4)});news(`${a.r.name} и ${b.r.name} ${text}`)}
function decide(f){const T=f.r.traits,roll=Math.random()*10,others=folk.filter(o=>o!==f);f.mate=null;f.t=4+Math.random()*5;f.act='walk';
 if(others.length&&roll<T.social){f.mate=rnd(others);f.act='seek';say(f,'👋')}
 else if(Math.random()*10<T.curious){f.to=land();f.act='explore';say(f,'🔍')}
 else if(Math.random()*12>T.active){const sleepy=T.active<4;f.act=sleepy?'💤':'rest';say(f,sleepy?'💤':rnd(['😌','🌟','🤔']),3)}
 else{f.to=land();say(f,T.joy>6?'😄':T.joy<4?'😶':'🙂')}}
function move(f,target,speed,dt){const ang=f.p.angleTo(target);if(ang<.05)return false;const axis=new V().crossVectors(f.p,target).normalize(),n=f.p.clone().applyAxisAngle(axis,Math.min(ang,speed*dt)).normalize();
 if(wet(n)){f.to=land();f.act='walk';f.mate=null;say(f,'💦');return false}
 f.dir.copy(n).sub(f.p).normalize();f.p.copy(n);f.step+=dt*speed*55;return true}
function update(f,dt,time){const T=f.r.traits,sp=.07+T.active*.022;if((f.t-=dt)<0)decide(f);let moving=false,hop=0,spin=0;
 const m=f.mate;
 if(f.act==='walk'||f.act==='explore'){moving=move(f,f.to,sp,dt);if(!moving&&f.act==='explore'){say(f,'❗');f.act='rest';f.t=2}}
 else if(f.act==='seek'&&m){if(f.p.angleTo(m.p)<.19){if(m.act!=='seek'&&m.mate)decide(f);else together(f,m)}else moving=move(f,m.p,sp*1.3,dt)}
 else if(f.act==='🏃'&&m){moving=move(f,f.r.id<m.r.id?m.p:f.to,sp*1.8,dt)}
 else if(f.act==='🎵'){spin=time*5;hop=Math.abs(Math.sin(time*8))*.1}
 else if(f.act==='🤸')hop=Math.abs(Math.sin(time*6))*.3;
 else if(m)f.dir.copy(m.p).sub(f.p).normalize();
 // общительные тянутся друг к другу и на прогулке
 if(f.act==='walk'&&T.social>7&&Math.random()<dt*.3){const o=folk.find(o=>o!==f&&o.r.traits.social>7);if(o)f.to=o.p.clone()}
 if(T.joy>7&&Math.random()<dt*.15)f.jump=.6;if(f.jump>0){f.jump-=dt;hop=Math.sin((.6-f.jump)/.6*Math.PI)*.25}
 const up=f.p,fw=f.dir.clone().addScaledVector(up,-f.dir.dot(up)).normalize();if(!fw.lengthSq())fw.set(1,0,0).cross(up).normalize();
 f.root.position.copy(up).multiplyScalar(R+hop);f.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V().crossVectors(up,fw),up,fw));f.root.rotateY(spin);
 f.legs.forEach((l,i)=>{const s=moving?Math.sin(f.step+i*Math.PI):0;l.position.z=.02+s*.11;l.position.y=.055+Math.max(0,moving?Math.cos(f.step+i*Math.PI):0)*.08});
 const sleep=f.act==='💤',b=Math.sin(time*(sleep?1.5:3)+f.step)*.03;f.body.scale.set(1-b/2,sleep?.8+b:1+b,1-b/2);f.body.position.y=sleep?.21:.27+(moving?Math.abs(Math.sin(f.step))*.04:0);f.body.rotation.z=moving?Math.sin(f.step)*.12:0;
 if((f.say-=dt)<0){f.bubble.visible=false;if(f.say<-4-Math.random()*20)say(f,T.joy>6?'😊':T.curious>6?'🤔':T.social>6?'🥰':'🙂')}}
// вращение, масштаб и выбор жителя
let drag=null,zoom=9.5;const ray=new THREE.Raycaster,pts=new Map;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);drag={x:e.clientX,y:e.clientY,d:0}};
cv.onpointermove=e=>{const old=pts.get(e.pointerId);if(!old)return;pts.set(e.pointerId,e);
 if(pts.size===2){const o=[...pts].find(([k])=>k!==e.pointerId)[1],dist=a=>Math.hypot(a.clientX-o.clientX,a.clientY-o.clientY);zoom=Math.max(6,Math.min(14,zoom*dist(old)/dist(e)));drag.d=99;return}
 const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;drag.d+=Math.abs(dx)+Math.abs(dy);follow=null;
 globe.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(dy*.007,dx*.007,0)))};
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(e.type!=='pointerup'||!drag||drag.d>8)return;const b=cv.getBoundingClientRect();
 ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);
 const hit=ray.intersectObjects(globe.children,true)[0];let o=hit&&hit.object;while(o&&!o.userData.f)o=o.parent;if(o){follow=o.userData.f;openCard(follow.r)}};
cv.onwheel=e=>{e.preventDefault();zoom=Math.max(6,Math.min(14,zoom+e.deltaY*.01))};
let last=0;ren.setAnimationLoop(ms=>{const dt=Math.min(.05,(ms-last)/1000);last=ms;const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
 ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const z=zoom*Math.max(1,.85/cam.aspect);cam.position.set(0,z*.3,z);cam.lookAt(0,.2,0);
 folk.forEach(f=>update(f,dt,ms/1000));
 if(follow){const q=new THREE.Quaternion().setFromUnitVectors(follow.p.clone().applyQuaternion(globe.quaternion),new V(0,.55,.83).normalize());globe.quaternion.premultiply(new THREE.Quaternion().slerp(q,dt*3))}
 ren.render(scene,cam)});
