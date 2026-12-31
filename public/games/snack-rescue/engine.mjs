export const W=1200,H=720,BASE={x:112,y:603,r:74};
export const stages=[
 {title:'草地開工',goal:26,time:65,spawn:5.0,rolling:7.8,wet:0,start:3},
 {title:'藍莓大暴走',goal:46,time:75,spawn:4.4,rolling:4.1,wet:1,start:4},
 {title:'野餐大搶救',goal:68,time:85,spawn:3.8,rolling:3.0,wet:3,start:5}
];
export const foods=[{name:'餅乾',value:2,need:1,r:22,color:'#c9874b'},{name:'草莓',value:4,need:2,r:27,color:'#e66069'},{name:'三明治',value:7,need:3,r:33,color:'#f4b86a'}];
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
function move(o,t,s,dt){const d=dist(o,t);if(d<.01)return true;const a=angle(o,t),m=Math.min(d,s*dt);o.x+=Math.cos(a)*m;o.y+=Math.sin(a)*m;o.dir=a;return d<=s*dt+.05}
let uid=0;
function helper(st,x,y){const h={id:++uid,x,y,dir:0,wobble:st.rng()*6,mode:'follow',job:null,stun:0};st.helpers.push(h);return h}
function snack(st,type,x,y){const f={id:++uid,type,x,y,dir:st.rng()*Math.PI*2,job:null};st.snacks.push(f);return f}
function spawn(st){const type=st.rng()<.46?0:st.rng()<.62?1:2;for(let i=0;i<20;i++){const p={x:245+st.rng()*880,y:90+st.rng()*530};if(dist(p,BASE)>155&&st.snacks.every(f=>dist(f,p)>80)&&st.puddles.every(q=>dist(q,p)>q.r+32)){snack(st,type,p.x,p.y);return}}}
function recruit(st){if(st.helpers.length>=12||st.recruits.length>=3)return;for(let i=0;i<20;i++){const p={x:250+st.rng()*840,y:120+st.rng()*470};if(st.recruits.every(q=>dist(q,p)>110)&&st.snacks.every(q=>dist(q,p)>52)&&st.puddles.every(q=>dist(q,p)>q.r+25)){st.recruits.push({...p,id:++uid});return}}}
export function newGame(index=0,rng=Math.random){const cfg=stages[index],st={index,cfg,rng,time:cfg.time,t:0,score:0,delivered:0,bumps:0,leader:{x:BASE.x+86,y:BASE.y-40,dir:0,stun:0},helpers:[],snacks:[],jobs:[],recruits:[],rollers:[],puddles:[],events:[],state:'play',lastSpawn:0,lastRoll:-2,lastRecruit:-6,dash:0,dashCd:0,nextBonus:12};for(let i=0;i<cfg.start;i++)helper(st,st.leader.x-15-i*19,st.leader.y+10+i*8);const spots=[[365,450],[430,200],[765,540],[720,305],[1010,170],[985,430],[515,590],[875,110],[1100,610]];for(let i=0;i<spots.length;i++)snack(st,i%3,...spots[i]);const puddlePositions=[[560,350,61],[900,315,72],[350,120,54]];for(let i=0;i<cfg.wet;i++){const [x,y,r]=puddlePositions[i];st.puddles.push({x,y,r})}st.recruits.push({id:++uid,x:315,y:275},{id:++uid,x:900,y:565});return st}
function emit(st,kind,x,y,text){st.events.push({kind,x,y,text})}
export function step(st,input,dt){if(st.state!=='play')return;dt=clamp(dt,0,.1);st.t+=dt;st.time=Math.max(0,st.time-dt);if(st.time<=0){st.state='lost';emit(st,'end',st.leader.x,st.leader.y,'時間到！');return}
 const L=st.leader;st.dashCd=Math.max(0,st.dashCd-dt);st.dash=Math.max(0,st.dash-dt);L.stun=Math.max(0,L.stun-dt);if(input.dash&&st.dashCd<=0){st.dash=.30;st.dashCd=2.6;emit(st,'dash',L.x,L.y,'咻！')}
 const wet=st.puddles.some(p=>dist(L,p)<p.r);let speed=(L.stun>0?80:230)*(wet?.54:1)*(st.dash>0?1.95:1);let dx=input.dx||0,dy=input.dy||0;
 if(input.target&&Math.abs(dx)+Math.abs(dy)<.01){const d=dist(L,input.target);if(d>8){dx=(input.target.x-L.x)/d;dy=(input.target.y-L.y)/d}}
 const n=Math.hypot(dx,dy);if(n>.01){L.dir=Math.atan2(dy,dx);L.x=clamp(L.x+dx/n*speed*dt,32,W-32);L.y=clamp(L.y+dy/n*speed*dt,34,H-34)}
 for(const h of st.helpers){h.stun=Math.max(0,h.stun-dt);if(h.mode==='follow'){const i=st.helpers.indexOf(h),a=L.dir+Math.PI+(i%2?1:-1)*(.35+Math.floor(i/2)*.22),r=32+Math.floor(i/2)*13;const tgt={x:L.x+Math.cos(a)*r,y:L.y+Math.sin(a)*r};move(h,tgt,h.stun?90:290,dt)}else if(h.mode==='return'){if(move(h,L,h.stun?95:310,dt)||dist(h,L)<31)h.mode='follow'}}
 for(let i=st.recruits.length-1;i>=0;i--){const p=st.recruits[i];if(dist(p,L)<45&&st.helpers.length<12){st.recruits.splice(i,1);helper(st,p.x,p.y);emit(st,'recruit',p.x,p.y,'+1 隊友！')}}
 // Only nearby leader dispatches; autonomous crews deliver in parallel.
 const available=()=>st.helpers.filter(h=>h.mode==='follow'&&h.stun<=0);
 for(const f of [...st.snacks].sort((a,b)=>dist(a,L)-dist(b,L))){const p=foods[f.type];if(!f.job&&dist(f,L)<p.r+55){const free=available();if(free.length>=p.need){const members=free.slice(0,p.need);const j={food:f,members,wait:.38,heading:angle(f,BASE)};f.job=j;for(const h of members){h.mode='carry';h.job=j}st.jobs.push(j);emit(st,'dispatch',f.x,f.y,'出發！')}}}
 for(let i=st.jobs.length-1;i>=0;i--){const j=st.jobs[i],f=j.food,p=foods[f.type];j.wait-=dt;if(j.wait<=0)move(f,BASE,125+(j.members.length-1)*12,dt);j.heading=angle(f,BASE);j.members.forEach((h,k)=>{const a=j.heading+Math.PI+(k-(j.members.length-1)/2)*1.2;move(h,{x:f.x+Math.cos(a)*(p.r+8),y:f.y+Math.sin(a)*(p.r+8)},275,dt)});if(dist(f,BASE)<BASE.r*.60){st.score+=p.value;st.delivered++;st.snacks=st.snacks.filter(x=>x!==f);st.jobs.splice(i,1);for(const h of j.members){h.job=null;h.mode='return'}emit(st,'deliver',BASE.x,BASE.y-35,'+'+p.value+' 點心');if(st.score>=st.nextBonus){st.nextBonus+=12;if(st.helpers.length<12){helper(st,BASE.x+30,BASE.y);emit(st,'recruit',BASE.x,BASE.y,'加班隊友 +1！')}}if(st.score>=st.cfg.goal){st.state='won';emit(st,'win',BASE.x,BASE.y,'野餐成功！');return}}}
 if(st.t-st.lastSpawn>st.cfg.spawn){st.lastSpawn=st.t;if(st.snacks.filter(f=>!f.job).length<12)spawn(st)}
 if(st.t-st.lastRecruit>15){st.lastRecruit=st.t;recruit(st)}
 if(st.t-st.lastRoll>st.cfg.rolling){st.lastRoll=st.t;const side=st.rng()<.5,vertical=st.rng()<.40;const velocity=185+st.index*48+st.rng()*70;const b=vertical?{x:250+st.rng()*890,y:side?-70:H+70,vx:(st.rng()-.5)*45,vy:side?velocity:-velocity}:{x:side?-70:W+70,y:90+st.rng()*490,vx:side?velocity:-velocity,vy:(st.rng()-.5)*45};st.rollers.push({...b,r:31+st.index*4,rot:0,hit:false});emit(st,'warn',clamp(b.x,38,W-38),clamp(b.y,38,H-38),'藍莓來了！')}
 for(let i=st.rollers.length-1;i>=0;i--){const b=st.rollers[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=dt*4;if(!b.hit&&dist(b,L)<b.r+21&&st.dash<=0&&L.stun<=0){b.hit=true;st.bumps++;L.stun=1.1;const a=angle(b,L);L.x=clamp(L.x+Math.cos(a)*48,32,W-32);L.y=clamp(L.y+Math.sin(a)*48,34,H-34);for(const h of st.helpers.filter(x=>x.mode==='follow')){h.stun=.65;h.x=clamp(h.x+Math.cos(a)*43,20,W-20);h.y=clamp(h.y+Math.sin(a)*43,20,H-20)}emit(st,'bump',L.x,L.y,'噗通！')}if(b.x<-100||b.x>W+100||b.y<-100||b.y>H+100)st.rollers.splice(i,1)}
}
