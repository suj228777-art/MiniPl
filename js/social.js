// Общие занятия жителей. Кто что затеет, зависит от характера
let events=[],wait=3;
const PLAY={ball:['⚽',2,3,'играют в мяч'],gift:['🎁',2,2,'обмениваются подарком'],ring:['🎶',3,5,'водят хоровод'],fire:['🔥',2,5,'греются у костра'],train:['🚂',3,5,'идут паровозиком'],summit:['🚩',1,2,'покоряют вершину'],quarrel:['😠',2,2,'поспорили']};
function prop(type){const g=new THREE.Group(),m=(geo,c,y=0)=>{const x=new THREE.Mesh(geo,flat({color:c}));x.position.y=y;g.add(x);return x};
 if(type==='ball'){m(ball,0xffffff).scale.setScalar(.09);m(ball,0xff6b5e).scale.set(.093,.035,.093)}
 if(type==='gift'){m(new THREE.BoxGeometry(.15,.13,.15),0xff6fa8);m(new THREE.BoxGeometry(.16,.14,.035),0xffd23d);m(new THREE.BoxGeometry(.035,.14,.16),0xffd23d)}
 if(type==='fire'){m(new THREE.ConeGeometry(.13,.34,7),0xff8a2b,.17);m(new THREE.ConeGeometry(.07,.22,6),0xffe14d,.14).position.z=.07;m(new THREE.CylinderGeometry(.17,.19,.06,8),0x6b4535,.02)}
 globe.add(g);return g}
function place(o,p,y){o.position.copy(p).multiplyScalar(R+heightAt(p)+y);o.quaternion.setFromUnitVectors(new V(0,1,0),p)}
const around=(c,a,r)=>{const [t,s]=basis(c);return c.clone().addScaledVector(t,Math.cos(a)*r).addScaledVector(s,Math.sin(a)*r).normalize()};
function finish(ev){if(ev.prop)globe.remove(ev.prop);events.splice(events.indexOf(ev),1);ev.who.forEach(f=>{f.ev=null;f.act='walk';f.to=land();f.t=4+Math.random()*4;say(f,ev.type==='quarrel'?'💛':'😊',3)})}
function begin(type){const [icon,min,max,text]=PLAY[type],free=folk.filter(f=>!f.ev&&f.act!=='💤');if(free.length<min)return;
 const lead=free.sort((a,b)=>b.r.traits.social+Math.random()*9-a.r.traits.social-Math.random()*9)[0];
 const who=free.sort((a,b)=>a.p.angleTo(lead.p)-b.p.angleTo(lead.p)).slice(0,max);let c=lead.p.clone();
 if(type==='summit'){const hills=forms().filter(f=>f.kind==='hill');if(!hills.length)return;c=vec(rnd(hills).d)}
 else if(who.some((f,i)=>wet(around(c,i/who.length*7,.18))))return;
 const ev={type,who,c,t:0,play:false,prop:['ball','gift','fire'].includes(type)?prop(type):null,goal:land()};if(ev.prop)place(ev.prop,c,.02);
 events.push(ev);who.forEach(f=>{f.ev=ev;f.mate=null;say(f,icon,3)});news(`${who.map(f=>f.r.name).join(', ')} ${text}`)}
function act(f,ev,dt){const i=ev.who.indexOf(f),n=ev.who.length,spin=ev.type==='ring'&&ev.play?ev.t*.8:0;
 let spot=around(ev.c,i/n*2*Math.PI+spin,ev.type==='summit'?i*.07:.17),go=f.p.angleTo(spot)>.06;
 if(ev.type==='train'&&ev.play){spot=i?ev.who[i-1].p:ev.goal;go=f.p.angleTo(spot)>(i?.15:.06);if(!i&&!go)ev.goal=land()}
 f.t=99;f.act=go?'walk':'rest';f.to=spot.clone();
 if(go)move(f,spot,.14,dt);else if(ev.type!=='train')f.dir.copy(ev.c).sub(f.p).normalize();
 if(!ev.play)return;const turn=Math.floor(ev.t/1.2)%n===i;
 if(turn&&!(f.jump>0)&&['ball','gift','summit'].includes(ev.type))f.jump=.6;
 if(f.say<0){const e={ball:'⚽',gift:turn?'🥳':'💝',ring:'🎵',fire:rnd(['✨','📖','😌','🍡']),train:'🚂',summit:rnd(['🚩','🤩','🔭']),quarrel:ev.t<4?rnd(['😠','💢']):rnd(['🥺','🤝','💛'])}[ev.type];if(Math.random()<dt*1.5)say(f,e,1.5)}
 if(ev.type==='quarrel'&&ev.t<4)f.body.rotation.z=Math.sin(ev.t*22)*.15}
const soloUpdate=update;update=(f,dt,time)=>{try{social(f,dt,time)}catch(e){console.error(e);events=[];folk.forEach(o=>o.ev=null);wait=30;soloUpdate(f,dt,time)}};
// ошибка в общем занятии не должна останавливать планету
const social=(f,dt,time)=>{const ev=f.ev;if(ev)act(f,ev,dt);soloUpdate(f,dt,time);if(ev&&ev.type==='quarrel'&&ev.play&&ev.t<4)f.body.rotation.z=Math.sin(ev.t*22)*.18;
 if(f!==folk[0])return;
 for(const e of [...events]){e.t+=dt;
  if(!e.play){if(e.who.every((w,i)=>w.p.angleTo(e.c)<.27)){e.play=true;e.t=0}else if(e.t>16)finish(e);continue}
  if(e.type==='ball'||e.type==='gift'){const k=e.t/1.2,a=e.who[Math.floor(k)%e.who.length],b=e.who[(Math.floor(k)+1)%e.who.length],x=k%1;place(e.prop,a.p.clone().lerp(b.p,x).normalize(),.3+Math.sin(x*Math.PI)*.45);e.prop.rotateY(k*6)}
  if(e.type==='fire'){const s=1+Math.sin(e.t*13)*.12;e.prop.scale.set(1,s,1)}
  if(e.t>(e.type==='quarrel'?7:11))finish(e)}
 if((wait-=dt)<0&&events.length<2){wait=4+Math.random()*4;const T=rnd(folk).r.traits;
  begin(rnd([...Object.keys(PLAY).filter(k=>k!=='quarrel'),T.active>6?'ball':'fire',T.joy>6?'ring':'gift',T.curious>6?'summit':'train',...(T.joy<4?['quarrel']:[])]))}};
const soloPopulate=populate;populate=()=>{events.forEach(e=>e.prop&&globe.remove(e.prop));events=[];soloPopulate()};
