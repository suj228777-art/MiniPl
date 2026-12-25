// Терраформирование и деревья. Лимиты не дают превратить планету в кашу
const LIMIT={hill:8,crack:5,tree:30},ICON={hill:'гор',crack:'расщелин',tree:'деревьев'};
let tool='spin';
// расцветки деревьев: название: [ствол, низ, середина, верх]. Новую добавьте строкой
const TREES={'базовый':['#8a5a3c','#2f9e6e','#3fba7d','#62d195'],'розовый':['#8a5a4c','#e8749f','#f593b7','#ffbdd3'],'осень':['#7a4a32','#c8552f','#e8842f','#ffb83d'],'зимний':['#6d5a6e','#7fa8d8','#a9cbea','#eef6ff'],'космос':['#4b3f72','#5a47b8','#8060d0','#b78cf0']};
const palette=()=>TREES[planet().treeSkin]||TREES['базовый'];const forms=()=>planet().hills||(planet().hills=[]),trees=()=>planet().trees||(planet().trees=[]);
const vec=a=>new V(a[0],a[1],a[2]),smooth=x=>x<=0?0:x*x*(3-2*x);
function shape(n,f){const d=vec(f.d),a=n.angleTo(d);if(a>.4)return 0;
 if(f.kind==='hill')return .5*Math.pow(smooth(1-a/.32),1.3);
 const t=new V(0,1,0).cross(d).normalize();if(!t.lengthSq())t.set(1,0,0);const s=new V().crossVectors(d,t),o=n.clone().sub(d);
 const x=o.dot(t),y=o.dot(s)+Math.sin(x*22)*.025;return -.24*smooth(1-Math.hypot(x/.34,y/.09))}
const heightAt=n=>forms().reduce((h,f)=>h+shape(n,f),0);
const planetMeshes=globe.children.slice(0,2);
planetMeshes.forEach((m,i)=>{const r=i?R*1.025:R;m.geometry=new THREE.SphereGeometry(r,192,128);m.userData.base=m.geometry.attributes.position.array.slice();m.userData.r=r});
planetMeshes[0].material.vertexColors=true;planetMeshes[0].material.needsUpdate=true;
const woods=new THREE.Group();globe.add(woods);
const cone=new THREE.ConeGeometry(1,1,12),trunk=new THREE.CylinderGeometry(.035,.05,.2,8),dark=flat({color:0x23344a,side:THREE.BackSide});
function tree(n){const g=new THREE.Group(),t=new THREE.Mesh(trunk,flat({color:palette()[0]}));t.position.y=.09;g.add(t);
 [[.2,.27,.3,palette()[1]],[.16,.42,.27,palette()[2]],[.11,.56,.22,palette()[3]]].forEach(([w,y,h,c])=>{for(const [mat,k] of [[flat({color:c}),1],[dark,1.13]]){const m=new THREE.Mesh(cone,mat);m.scale.set(w*k,h*k,w*k);m.position.y=y;g.add(m)}});
 g.position.copy(n).multiplyScalar(R+heightAt(n)-.02);g.quaternion.setFromUnitVectors(new V(0,1,0),n);woods.add(g)}
function reshape(){const n=new V();planetMeshes.forEach(m=>{const pos=m.geometry.attributes.position,b=m.userData.base,col=[];
  for(let i=0;i<pos.count;i++){n.fromArray(b,i*3).normalize();const h=heightAt(n),r=m.userData.r+h;pos.setXYZ(i,n.x*r,n.y*r,n.z*r);
   // плоские ступени цвета вместо теней
   const k=h<-.12?.3:h<-.02?.6:h>.2?.86:1;if(h>.3)col.push(2,1.8,7);else col.push(k,k,k)}
  pos.needsUpdate=true;m.geometry.setAttribute('color',new THREE.Float32BufferAttribute(col,3));m.geometry.computeBoundingSphere()});
 woods.clear();trees().forEach(a=>tree(vec(a)))}
const baseWet=wet;wet=p=>baseWet(p)||heightAt(p)<-.05;
const baseUpdate=update;update=(f,dt,time)=>{baseUpdate(f,dt,time);f.root.position.addScaledVector(f.p,heightAt(f.p))};
const basePopulate=populate;populate=()=>{reshape();basePopulate()};
const baseDecide=decide;decide=f=>{baseDecide(f);if(trees().length&&f.act==='walk'&&Math.random()*14<f.r.traits.curious){f.to=vec(rnd(trees()));say(f,'🌳',3)}};
function edit(n){const near=(a,d)=>n.angleTo(vec(a))<d;
 if(tool==='erase'){const i=trees().findIndex(a=>near(a,.15));if(i>=0)trees().splice(i,1);else{const j=forms().findIndex(f=>near(f.d,.3));if(j<0)return news('Здесь нечего убирать');forms().splice(j,1)}}
 else{const list=tool==='tree'?trees():forms().filter(f=>f.kind===tool);
  if(list.length>=LIMIT[tool])return news(`Лимит ${ICON[tool]}: ${LIMIT[tool]}. Уберите лишнее`);
  if(tool==='tree'){if(wet(n))return news('Здесь дерево не вырастет');if(trees().some(a=>near(a,.12)))return news('Деревьям нужно место');trees().push(n.toArray())}
  else{if(forms().some(f=>near(f.d,.55)))return news('Слишком близко к другой горе или расщелине');forms().push({kind:tool,d:n.toArray()});
   planet().trees=trees().filter(a=>tool!=='crack'||shape(vec(a),{kind:'crack',d:n.toArray()})>-.03)}}
 save();reshape();folk.forEach(f=>{if(wet(f.p))f.p=land()})}
const baseUp=cv.onpointerup;cv.onpointerup=cv.onpointercancel=e=>{if(tool==='spin')return baseUp(e);pts.delete(e.pointerId);if(e.type!=='pointerup'||!drag||drag.d>8)return;
 const b=cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);
 const hit=ray.intersectObject(planetMeshes[0])[0];if(hit)edit(globe.worldToLocal(hit.point.clone()).normalize())};
const bar=document.createElement('div');bar.className='row';document.getElementById('stage').after(bar);
Object.entries({spin:'Крутить',hill:'⛰ Гора',crack:'🕳 Расщелина',tree:'🌳 Дерево',erase:'Убрать'}).forEach(([k,text])=>{const b=document.createElement('button');b.textContent=text;b.className=k===tool?'on':'';
 b.onclick=()=>{tool=k;[...bar.children].forEach(x=>x.className=x===b?'on':'');news(k==='spin'?'Крутите планету и нажимайте на жителей':'Нажмите на планету')};bar.append(b)});
const reset=document.createElement('button');reset.textContent='Сбросить ландшафт';bar.append(reset);
reset.onclick=()=>{if(!confirm('Убрать все горы, расщелины и деревья на этой планете? Жители и расцветки останутся.'))return;planet().hills=[];planet().trees=[];save();reshape();news('Ландшафт сброшен')};
const skins=document.getElementById('skins');
new MutationObserver(()=>{if(document.getElementById('treeRow'))return;const row=document.createElement('div');row.id='treeRow';row.className='row';row.append('Деревья');
 for(const name in TREES){const b=document.createElement('button');b.textContent=name;b.className=palette()===TREES[name]?'on':'';
  b.onclick=()=>{planet().treeSkin=name;save();reshape();[...row.children].forEach(x=>x.className=x===b?'on':'')};row.append(b)}
 skins.append(row)}).observe(skins,{childList:true});
