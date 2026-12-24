const LAYERS={grass:'Трава',sand:'Песок',water:'Вода',pattern:'Узор'},TRAITS={joy:'Радость',curious:'Любознательность',active:'Активность',social:'Общительность'};
const rnd=a=>a[Math.random()*a.length|0],uid=()=>Math.random().toString(36).slice(2,9);
const newPlanet=n=>({id:uid(),name:'Планета '+n,skin:{grass:'base',sand:'base',water:'base',pattern:'base'},residents:[]});
let S;try{S=JSON.parse(localStorage.miniPl)}catch(e){}
if(!S){const p=newPlanet(1);S={planets:[p],cur:p.id,unlocked:{grass:['base'],sand:['base'],water:['base'],pattern:['base']},gift:'',breath:0,pending:0,min:5,rate:6}}
const save=()=>{try{localStorage.miniPl=JSON.stringify(S)}catch(e){}};
const planet=()=>S.planets.find(p=>p.id===S.cur)||S.planets[0];
const color=()=>'#'+[0,0,0].map(()=>(70+Math.random()*180|0).toString(16).padStart(2,'0')).join('');
const newResident=()=>({id:uid(),name:rnd(['Бо','Мими','Луни','Пип','Зу','Коко','Нори','Тяпа']),body:color(),right:color(),left:color(),eyes:rnd(['#ffffff','#fff2a8','#bff6ff','#ffd1e8']),mark:rnd(['нет','пятна','полосы','животик']),traits:Object.fromEntries(Object.keys(TRAITS).map(k=>[k,1+Math.random()*10|0]))});
// узор тела; используется и на портрете, и на 3D-теле
function skinCanvas(r,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=r.body;g.fillRect(0,0,w,h);g.fillStyle='#ffffff66';
 if(r.mark==='пятна')for(let i=0;i<14;i++){g.beginPath();g.arc((i*37)%w,h*.15+(i*23)%(h*.7),w*.04,0,7);g.fill()}
 if(r.mark==='полосы')for(let y=h*.55;y<h;y+=h*.14)g.fillRect(0,y,w,h*.06);
 if(r.mark==='животик'){g.beginPath();g.ellipse(w*.25,h*.7,w*.09,h*.2,0,0,7);g.fill()}return c}
// спрайт 100×100: левая нога, правая нога, тело, глаза
function portrait(r){const c=document.createElement('canvas');c.width=c.height=100;const g=c.getContext('2d');
 const oval=(x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
 oval(22,87,14,9,r.left);oval(78,87,14,9,r.right);oval(50,47,40,40,'#0006');
 g.save();g.beginPath();g.arc(50,47,35,0,7);g.clip();g.drawImage(skinCanvas(r,140,70),15,12);g.restore();
 oval(39,42,4,11,r.eyes);oval(61,42,4,11,r.eyes);return c.toDataURL()}
