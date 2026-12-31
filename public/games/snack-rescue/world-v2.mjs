export const W=2400,H=1600;
export const HOME={x:1110,y:810,r:82};
export const RES={berry:{label:'莓果',color:'#ec7777'},wood:{label:'枝條',color:'#d0a165'},stone:{label:'石子',color:'#a6b7c7'}};
export const PLANS={
 pantry:{name:'莓果倉庫',cost:{wood:8,stone:4},time:7,benefit:'招募 2 位搬運工'},
 workshop:{name:'松果工坊',cost:{wood:14,stone:8,berry:6},time:10,benefit:'小隊工作速度提升'},
 hall:{name:'點心派對屋',cost:{wood:18,stone:12,berry:25},time:13,benefit:'完成野餐聚落'},
 burrow:{name:'小鼠宿舍',cost:{wood:9,berry:8},time:7,benefit:'多 3 位搬運工'}
};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let id=0;
export function makeWorld(seed=4907){const rng=seeded(seed);const s={rng,t:0,day:1,inventory:{berry:4,wood:3,stone:2},workers:[],nodes:[],structures:[],jobs:[],critters:[],events:[],leader:{x:HOME.x+18,y:HOME.y+110,dir:0,v:0,stun:0},boost:1,goal:false,stats:{loads:0,builds:0,bump:0},weather:'sun',lastWeather:0,light:1,queued:0};for(let i=0;i<6;i++)addWorker(s);const types=['wood','stone','berry'];for(let i=0;i<42;i++){const type=types[i%3];const a=i*2.39996, r=235+((i*67)%550);let x=clamp(HOME.x+Math.cos(a)*r*1.35,95,W-95),y=clamp(HOME.y+Math.sin(a)*r,90,H-90);if(s.nodes.some(n=>dist(n,{x,y})<87)){x=clamp(x+84,95,W-95);y=clamp(y+75,90,H-90)}s.nodes.push({id:++id,type,x,y,amount:12+Math.floor(rng()*7),max:18,regen:0,workers:0,dir:rng()*6.28})}for(let i=0;i<7;i++)s.critters.push({x:200+rng()*(W-400),y:180+rng()*(H-360),dir:rng()*6.28,speed:45+rng()*28,phase:rng()*6.28});return s}
function addWorker(s){s.workers.push({id:++id,x:HOME.x+(s.rng()-.5)*100,y:HOME.y+35+s.rng()*55,dir:s.rng()*6.28,v:0,phase:s.rng()*6.28,mode:'idle',job:null,carry:null,progress:0,stun:0})}
const evt=(s,kind,x,y,msg)=>s.events.push({kind,x,y,msg});
function move(o,p,speed,dt){const d=dist(o,p);o.v=0;if(d<4)return true;const a=Math.atan2(p.y-o.y,p.x-o.x);o.dir=a;const m=Math.min(d,speed*dt);o.x=clamp(o.x+Math.cos(a)*m,35,W-35);o.y=clamp(o.y+Math.sin(a)*m,35,H-35);o.v=speed;return d<speed*dt+4}
export function canBuild(s,type,p){const plan=PLANS[type];if(!plan)return '未知設施';if(!Object.entries(plan.cost).every(([k,v])=>s.inventory[k]>=v))return '材料還不夠';if(s.structures.some(b=>b.type===type)&&type!=='burrow')return '已經有這座設施';if(type==='hall'&&!s.structures.some(b=>b.type==='workshop'&&b.done))return '先完成松果工坊';if(type==='workshop'&&!s.structures.some(b=>b.type==='pantry'&&b.done))return '先完成莓果倉庫';if(type==='burrow'&&s.workers.length>=18)return '聚落已經住滿了';if(!p)return '';if(p.x<90||p.y<90||p.x>W-90||p.y>H-90)return '離世界邊界太近';if(dist(p,HOME)<160||dist(p,HOME)>470)return '請在營地周圍建造';if(s.structures.some(b=>dist(b,p)<130)||s.nodes.some(n=>n.amount>0&&dist(n,p)<85))return '這裡被佔用了';return ''}
export function orderGather(s,nodeId){const n=s.nodes.find(n=>n.id===nodeId);if(!n||n.amount<=0)return false;let j=s.jobs.find(j=>j.kind==='gather'&&j.target===n.id);if(j){if(j.active){j.active=false;evt(s,'cancel',n.x,n.y,'暫停採集');return true}j.active=true}else{s.jobs.push({kind:'gather',target:n.id,active:true});}evt(s,'order',n.x,n.y,'採集！');return true}
export function build(s,type,p){const why=canBuild(s,type,p);if(why)return why;for(const [k,v] of Object.entries(PLANS[type].cost))s.inventory[k]-=v;const b={id:++id,type,x:p.x,y:p.y,progress:0,done:false,phase:0};s.structures.push(b);s.jobs.unshift({kind:'build',target:b.id,active:true});evt(s,'build',p.x,p.y,'開工！');return ''}
function targetJob(s,j){return j.kind==='build'?s.structures.find(b=>b.id===j.target):s.nodes.find(n=>n.id===j.target)}
function pickJob(s,w){const choices=s.jobs.filter(j=>j.active).map(j=>({j,p:targetJob(s,j),count:s.workers.filter(x=>x.job===j).length})).filter(x=>x.p&&(x.j.kind==='build'?!x.p.done&&x.count<3:x.p.amount>0&&x.count<3));choices.sort((a,b)=>(a.j.kind==='build'?-160:0)+a.count*250+dist(a.p,w)-((b.j.kind==='build'?-160:0)+b.count*250+dist(b.p,w)));return choices[0]?.j||null}
function delivery(s){return s.structures.find(b=>b.type==='pantry'&&b.done)||HOME}
export function tick(s,dt,input={}){dt=clamp(dt,0,.08);s.t+=dt;s.day=1+Math.floor(s.t/105);s.leader.stun=Math.max(0,s.leader.stun-dt);
 if(input.target)move(s.leader,input.target,s.leader.stun?76:230,dt);else if(input.dx||input.dy){let n=Math.hypot(input.dx||0,input.dy||0);move(s.leader,{x:s.leader.x+(input.dx||0)/n*100,y:s.leader.y+(input.dy||0)/n*100},s.leader.stun?76:230,dt)}else s.leader.v=0;
 if(s.t-s.lastWeather>42){s.lastWeather=s.t;s.weather=s.weather==='sun'?'breeze':s.weather==='breeze'?'rain':'sun';evt(s,'weather',HOME.x,HOME.y,s.weather==='rain'?'下起糖霜雨！':s.weather==='breeze'?'微風來了！':'太陽回來了！')}
 s.light=.94+.06*Math.sin(s.t/20);
 for(const n of s.nodes){if(n.amount<=0){n.regen+=dt;if(n.regen>=16){n.amount=n.max;n.regen=0;evt(s,'grow',n.x,n.y,'長回來啦！')}}}
 for(const c of s.critters){c.dir+=Math.sin(s.t*.65+c.phase)*dt*.75;c.x+=Math.cos(c.dir)*c.speed*dt;c.y+=Math.sin(c.dir)*c.speed*dt;if(c.x<70||c.x>W-70||c.y<70||c.y>H-70){c.dir=Math.atan2(H/2-c.y,W/2-c.x);c.x=clamp(c.x,70,W-70);c.y=clamp(c.y,70,H-70)}if(dist(c,s.leader)<35&&!s.leader.stun){s.leader.stun=.7;s.stats.bump++;evt(s,'bump',s.leader.x,s.leader.y,'借過！')}}
 for(const w of s.workers){w.v=0;const speed=(w.carry?110:154)*s.boost;
 if(w.mode==='idle'){w.job=pickJob(s,w);if(w.job){w.mode='go';w.progress=0}else{const a=w.phase+s.t*.16,p={x:HOME.x+Math.cos(a)*92,y:HOME.y+Math.sin(a)*80};move(w,p,55,dt);continue}}
 const j=w.job,p=j&&targetJob(s,j);
 if(w.mode==='return'){const dest=delivery(s);if(move(w,{x:dest.x+20*Math.sin(w.phase),y:dest.y+26*Math.cos(w.phase)},speed,dt)){if(w.carry){s.inventory[w.carry]+=2;s.stats.loads++;evt(s,'deliver',w.x,w.y,'+2 '+RES[w.carry].label);w.carry=null}w.mode='idle';w.job=null}continue}
 if(!j||!p||!j.active||(j.kind==='build'?p.done:p.amount<=0)){w.mode='idle';w.job=null;continue}
 const a=w.phase;const q={x:p.x+Math.cos(a)*(j.kind==='build'?52:23),y:p.y+Math.sin(a)*(j.kind==='build'?36:17)};
 if(w.mode==='go'){if(move(w,q,speed,dt)){w.mode='work';w.progress=0}continue}
 if(w.mode==='work'){w.dir=Math.atan2(p.y-w.y,p.x-w.x);w.progress+=dt*s.boost;
 if(j.kind==='gather'&&w.progress>=1.45){if(p.amount>0){p.amount=Math.max(0,p.amount-2);w.carry=p.type;w.mode='return';w.progress=0;evt(s,'harvest',p.x,p.y,'啵！')}else{w.mode='idle';w.job=null}}
 if(j.kind==='build'){p.progress=Math.min(1,p.progress+dt*s.boost/PLANS[p.type].time);if(p.progress>=1&&!p.done){p.done=true;j.active=false;s.stats.builds++;evt(s,'complete',p.x,p.y,PLANS[p.type].name+' 完工！');if(p.type==='pantry')for(let i=0;i<2;i++)addWorker(s);if(p.type==='burrow')for(let i=0;i<3;i++)addWorker(s);if(p.type==='workshop')s.boost=1.4;if(p.type==='hall'){s.goal=true;evt(s,'party',p.x,p.y,'派對開始！')}}}}
 }
 s.queued=s.jobs.filter(j=>j.active).length;
}
