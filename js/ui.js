const $=id=>document.getElementById(id),card=$('card');
function el(tag,text,parent,fn){const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;parent.append(e);return e}
function render(){const p=planet();['planets','skins','people'].forEach(i=>$(i).innerHTML='');
 S.planets.forEach(q=>el('button',`${q.name} (${q.residents.length}/10)`,$('planets'),()=>{S.cur=q.id;refresh()}).className=q.id===p.id?'on':'');
 const add=el('button','Новая планета',$('planets'),()=>{const n=newPlanet(S.planets.length+1);S.planets.push(n);S.cur=n.id;claim();refresh()});add.disabled=S.planets.some(q=>q.residents.length<10);
 const DECOR={...LAYERS,tree:'Деревья'},names=l=>l==='tree'?Object.keys(TREES):MANIFEST[l];
 S.unlocked.tree=S.unlocked.tree||['базовый'];S.planets.forEach(q=>{if(q.treeSkin==='сакура')q.treeSkin='розовый';if(TREES[q.treeSkin]&&!S.unlocked.tree.includes(q.treeSkin))S.unlocked.tree.push(q.treeSkin)});
 for(const l in DECOR){const row=el('div','',$('skins'));row.className='row';el('span',DECOR[l],row);S.unlocked[l].forEach(n=>el('button',n==='base'?'базовый':n,row,()=>{if(l==='tree'){p.treeSkin=n;reshape()}else{p.skin[l]=n;paint()}save();render()}).className=(l==='tree'?p.treeSkin||'базовый':p.skin[l])===n?'on':'')}
 const g=$('gift'),used=S.gift===new Date().toDateString(),left=Object.keys(DECOR).flatMap(l=>names(l).filter(n=>!S.unlocked[l].includes(n)).map(n=>[l,n]));
 g.disabled=used||!left.length;g.textContent=!left.length?'Все украшения собраны':used?'Новое украшение будет завтра':'Забрать украшение дня';
 g.onclick=()=>{const [l,n]=rnd(left);S.unlocked[l].push(n);S.gift=new Date().toDateString();save();render();news(`Подарок: ${DECOR[l].toLowerCase()} «${n}»`)};
 if(!p.residents.length)el('p','Пока никого. Подышите 5 минут, и житель прилетит.',$('people'));
 p.residents.forEach((r,i)=>{const b=el('button','',$('people'),()=>{follow=folk.find(f=>f.r===r);openCard(r)});el('img','',b).src=portrait(r);el('span',r.name,b);b.style.animationDelay=i*.17+'s'})}
function refresh(){save();render();paint().then(populate)}
function openCard(r){card.innerHTML='';el('img','',card).src=portrait(r);const i=el('input','',card);i.value=r.name;i.maxLength=20;i.oninput=()=>{r.name=i.value;save()};
 for(const k in TRAITS){const d=el('p',TRAITS[k]+' '+r.traits[k]+'/10 ',card),m=el('meter','',d);m.max=10;m.value=r.traits[k]}
 el('button','Экспорт жителя',card,()=>download('resident',r));el('button','Закрыть',card,()=>card.close())}
 const show=openCard;openCard=r=>{show(r);if(!card.open)card.showModal()};card.onclose=()=>{follow=null;render()};
function claim(){while(S.pending>0&&planet().residents.length<10){const r=newResident();planet().residents.push(r);S.pending--;save();populate();render();openCard(r)}}
function download(type,data){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'miniPl',type,data},null,1)]));a.download=`miniPl-${type}.json`;a.click()}
// импорт проверяется, чтобы чужой файл не сломал сохранение
const okR=r=>r&&typeof r.name==='string'&&['body','left','right','eyes'].every(k=>/^#[0-9a-f]{6}$/i.test(r[k]))&&r.traits&&Object.keys(TRAITS).every(k=>r.traits[k]>=1&&r.traits[k]<=10);
const okP=p=>p&&typeof p.name==='string'&&p.skin&&Object.keys(LAYERS).every(l=>/^[^\/\\.]+$/.test(p.skin[l]))&&Array.isArray(p.residents)&&p.residents.length<=10&&p.residents.every(okR)&&okT(p);
const okV=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite),okT=p=>(p.trees||[]).length<=30&&(p.trees||[]).every(okV)&&(p.hills||[]).length<=13&&(p.hills||[]).every(f=>(f.kind==="hill"||f.kind==="crack")&&okV(f.d));
$('file').onchange=async e=>{try{const {app,type,data}=JSON.parse(await e.target.files[0].text());if(app!=='miniPl')throw 0;
 if(type==='all'){if(!data.planets.length||!data.planets.every(okP)||!Object.keys(LAYERS).every(l=>Array.isArray(data.unlocked[l]))||!confirm('Заменить все данные игры?'))throw 0;S=data}
 else if(type==='planet'){if(!okP(data))throw 0;data.id=uid();S.planets.push(data);S.cur=data.id}
 else{if(!okR(data)||planet().residents.length>=10)throw 0;data.id=uid();planet().residents.push(data)}
 refresh();news('Импортировано')}catch(x){alert('Не удалось импортировать: файл не подходит или на планете уже 10 жителей')}e.target.value=''};
document.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>b.dataset.do==='import'?$('file').click():download(b.dataset.do,b.dataset.do==='all'?S:planet()));
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{['home','breath'].forEach(i=>$(i).hidden=i!==b.dataset.page);document.querySelectorAll('nav button').forEach(x=>x.className=x===b?'on':'');wheels()});
// колёса как на айфоне
function wheel(id,key,from,to){const w=$(id);for(let n=from;n<=to;n++)el('div',n,w,()=>w.scrollTo({top:(n-from)*40,behavior:'smooth'}));w.onscroll=()=>{if(w.clientHeight){S[key]=Math.max(from,Math.min(to,from+Math.round(w.scrollTop/40)));save()}};return()=>w.scrollTop=(S[key]-from)*40}
const set=[wheel('wMin','min',1,60),wheel('wRate','rate',3,12)],wheels=()=>set.forEach(f=>f());
// звезда и лучи
const pt=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
$('star').setAttribute('d','M'+Array.from({length:10},(_,i)=>pt(i*Math.PI/5-Math.PI/2,i%2?21:45)).join('L')+'Z');
$('rays').innerHTML=Array.from({length:18},(_,i)=>`<path d="M${pt(i*.349,73)}L${pt(i*.349+.1,92)}"/>`).join('');
const size=k=>$('star').setAttribute('transform',`scale(${.65+k*.8})`);size(0);
let audio,run=null,lock;
function bell(inhale){const t=audio.currentTime;[1,2.01].forEach((m,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=(inhale?523:392)*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i?.04:.18,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+2);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+2)})}
function progress(){$('fill').style.width=S.breath/3+'%';const s=Math.ceil(300-S.breath);$('left').textContent=`До жителя ${s/60|0}:${String(s%60).padStart(2,'0')}`+(S.pending?`. Ждут новую планету: ${S.pending}`:'')}
function stop(text){clearInterval(run);run=null;lock&&lock.release();lock=null;$('go').textContent='Начать';$('phase').textContent=text;size(0);save()}
$('go').onclick=async()=>{if(run)return stop('Пауза');audio=audio||new AudioContext;audio.resume();$('go').textContent='Остановить';
 let t=0,prev=performance.now(),half=-1;const len=30/S.rate,total=S.min*60;
 run=setInterval(()=>{const now=performance.now(),dt=Math.min(1.5,(now-prev)/1000);prev=now;t+=dt;S.breath+=dt;
  if(S.breath>=300){S.breath-=300;S.pending++;claim()}
  const h=t/len|0,x=(t%len)/len,inh=h%2===0;if(h!==half){half=h;bell(inh);$('phase').textContent=inh?'Вдох':'Выдох';save()}
  const k=(1-Math.cos(x*Math.PI))/2;size(inh?k:1-k);progress();if(t>=total)stop('Готово. Вы молодец')},40);
 try{lock=await navigator.wakeLock.request('screen')}catch(e){}};
document.querySelector('nav button').className='on';progress();claim();refresh();
