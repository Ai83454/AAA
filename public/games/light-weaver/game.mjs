import {levels,chapters} from './levels.mjs?v=3';
import {N,key,buildLevel,trace,rating} from './engine.mjs?v=3';
const $=id=>document.getElementById(id);
const board=$('board'), canvas=$('beam'), ctx=canvas.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let saved={best:{},completed:{}};
try{
 const stored=JSON.parse(localStorage.getItem('lightweaver-v2')||'null');
 if(stored&&typeof stored==='object'){saved.best=stored.best||{};saved.completed=stored.completed||{}}
 const old=JSON.parse(localStorage.getItem('lightweaver-v1')||'{}');
 for(const [i,n] of Object.entries(old||{}))if(Number.isFinite(n)&&saved.best[i]==null){saved.best[i]=n;saved.completed[i]=true}
}catch{}
function persist(){try{localStorage.setItem('lightweaver-v2',JSON.stringify(saved))}catch{}}
let index=0,level,m,history=[],moves=0,assisted=false,won=false,tileMap={},result=null,burstAt=0,frame=0,width=0,height=0,dpr=1;
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function syncMap(){
 const $levels=$('levels');$levels.replaceChildren();let total=0,done=0;
 chapters.forEach((chapter,c)=>{
 const section=document.createElement('div');section.className='chapter-group';
 const h=document.createElement('p');h.className='chapter-name';h.textContent=chapter;section.append(h);
 const grid=document.createElement('div');grid.className='level-grid';
 for(let i=c*4;i<Math.min(levels.length,c*4+4);i++){
  const b=document.createElement('button'),n=document.createElement('strong'),s=document.createElement('small'),best=saved.best[i];
  const score=best==null?0:rating(best,buildLevel(levels[i],i).par);total+=score;if(saved.completed[i])done++;
  b.className='lv'+(i===index?' active':'')+(saved.completed[i]?' done':'');b.setAttribute('aria-pressed',String(i===index));b.setAttribute('aria-label','關卡 '+(i+1)+' '+levels[i].name+(saved.completed[i]?' 已完成':''));
  n.textContent=String(i+1).padStart(2,'0');s.textContent=stars(score);b.append(n,s);b.onclick=()=>load(i);grid.append(b);
 }
 section.append(grid);$levels.append(section);
 });
 $('progress').textContent=done+' / '+levels.length;$('totalStars').textContent=total+' / '+(levels.length*3)+' ★';$('progressFill').style.width=done/levels.length*100+'%';
}
function load(i){
 index=i;level=buildLevel(levels[i],i);m={...level.mirrors};history=[];moves=0;assisted=false;won=false;burstAt=0;
 $('victory').hidden=true;
 board.querySelectorAll('.tile').forEach(b=>b.remove());tileMap={};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const k=key(x,y),b=document.createElement('button');b.className='tile';b.type='button';b.disabled=true;tileMap[k]=b;
  if(k===key(...level.source)){b.classList.add('source');b.innerHTML='<span class="disc"></span>';b.setAttribute('aria-label','光源')}
  else if(k===key(...level.goal)){b.classList.add('goal');if(level.goalColor)b.classList.add('needs-'+level.goalColor);b.innerHTML='<span class="disc"></span>';b.setAttribute('aria-label','星核')}
  else if(level.filters.has(k)){b.classList.add('filter');b.innerHTML='<span class="disc"></span><span class="color-mark"></span>';b.disabled=false;b.onclick=()=>turn(k)}
  else if(Object.hasOwn(m,k)){b.classList.add('mirror');b.innerHTML='<span class="disc"><i></i></span>';b.disabled=false;b.onclick=()=>turn(k)}
  else if(level.crystals.has(k)){b.classList.add('crystal');b.innerHTML='<span class="disc"></span>';if(level.crystalColors.has(k))b.classList.add('needs-'+level.crystalColors.get(k));b.setAttribute('aria-label','待點亮結晶')}
  else if(level.blocks.has(k)){b.classList.add('block');b.setAttribute('aria-label','石牆')}
  else b.setAttribute('aria-hidden','true');
  board.insertBefore(b,canvas);
 }
 $('chapter').textContent=chapters[Math.floor(i/4)];$('levelTitle').textContent=levels[i].name;$('levelNumber').textContent=String(i+1).padStart(2,'0');
 $('objective').textContent=i===0?'讓光束轉向上方，再向右抵達星核。鏡片可以反覆點擊。':level.filters.size?'切換稜鏡顏色，將對應顏色的光送入結晶與星核。藍色標記需要青藍光，金色需要琥珀光。':level.crystals.size?'沿途點亮所有結晶，再把光束送入星核。':'旋轉鏡片，找到通往星核的路線。';
 syncMap();update();
}
function turn(k){if(won)return;history.push(k);m[k]^=1;moves++;update()}
function update(){
 const was=won;result=trace(level,m);won=result.won;const active=new Set(result.points.map(p=>key(...p)));
 for(const [k,a] of Object.entries(m)){const b=tileMap[k];b.style.setProperty('--angle',a===0?'0deg':'90deg');if(level.filters.has(k)){b.classList.toggle('cyan',!!a);b.setAttribute('aria-label','稜鏡 '+k+'，'+(a?'青藍光':'琥珀光'))}else b.setAttribute('aria-label','鏡片 '+k+'，方向 '+(a===0?'右上':'右下'));b.classList.toggle('on-path',active.has(k));b.disabled=won}
 for(const k of level.crystals){tileMap[k].classList.toggle('lit',result.hits.has(k));tileMap[k].setAttribute('aria-label',result.hits.has(k)?'已點亮結晶':'待點亮結晶')}
 tileMap[key(...level.goal)].classList.toggle('lit',won);
 if(won&&!was){burstAt=performance.now();saved.completed[index]=true;if(!assisted&&(saved.best[index]==null||moves<saved.best[index]))saved.best[index]=moves;persist();syncMap();$('victoryStars').textContent=assisted?'✧':stars(rating(moves,level.par));$('victoryText').textContent=assisted?'使用提示完成 · 不計星等':moves+' 步完成 · '+(moves<=level.par?'完美光路！':'繼續挑戰最佳紀錄');$('continue').textContent=index===levels.length-1?'返回第一關':'前往下一關 →';$('victory').hidden=false}
 $('moves').textContent=moves;$('par').textContent=level.par;$('best').textContent=saved.best[index]??'—';$('crystals').textContent=level.crystals.size?result.hits.size+'/'+level.crystals.size:'—';
 $('next').disabled=!won;$('next').textContent=index===levels.length-1?'返回第一關 ↻':'下一關 →';$('hint').disabled=won;$('undo').disabled=won||!history.length;
 const msg=$('msg');msg.className='notification'+(won?' win':result.blocked||result.goalReached||result.loop?' warn':'');
 if(won)msg.textContent=(assisted?'關卡完成 · 提示通關不計星等':stars(rating(moves,level.par))+'　星核點亮！')+(index===levels.length-1?'　終章完成。':'');
 else if(result.goalReached)msg.textContent=result.hits.size<level.crystals.size?'仍有結晶未點亮，檢查光路與顏色。':'星核需要另一種顏色的光束。';
 else if(result.blocked)msg.textContent='光束被石牆阻擋，試著改變反射路線。';
 else if(result.loop)msg.textContent='光束形成循環，轉動其他鏡片解除循環。';
 else if(assisted)msg.textContent='提示已使用，本局不計入最佳紀錄。';
 else msg.textContent=level.filters.size?'切換稜鏡顏色，點亮相同顏色的結晶。':level.crystals.size?'讓光束經過每顆結晶，再抵達星核。':'轉動鏡片，讓光束抵達星核。';
 paint(performance.now());
}
$('reset').onclick=()=>load(index);
$('undo').onclick=()=>{if(!won&&history.length){const k=history.pop();m[k]^=1;moves++;update();tileMap[k].focus()}};
$('hint').onclick=()=>{if(won)return;const k=Object.keys(level.solution).find(k=>m[k]!==level.solution[k]);if(k){assisted=true;turn(k);tileMap[k].focus()}};
$('next').onclick=()=>{if(won){load((index+1)%levels.length);if(innerWidth<780)$('levelTitle').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'})}};
$('continue').onclick=()=>$('next').onclick();
$('review').onclick=()=>{$('victory').hidden=true;$('next').focus()};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('msg').textContent='此裝置不支援全螢幕模式。'}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'⛶ 離開全螢幕':'⛶ 全螢幕';paint(performance.now())});
function resize(){
 const w=board.clientWidth,h=board.clientHeight,scale=Math.min(devicePixelRatio||1,2);
 if(w!==width||h!==height||scale!==dpr){width=w;height=h;dpr=scale;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
}
function paint(now){
 if(!result)return;resize();ctx.clearRect(0,0,width,height);
 const cw=width/N,ch=height/N,p=result.points.map(([x,y])=>[(x+.5)*cw,(y+.5)*ch]);if(p.length<2)return;
 const q=Math.max(1,width/550), base=won?'#68f6bf':'#ffc46c';
 const groups=[];for(let i=0;i<p.length-1;i++){const color=result.colors[i]==='cyan'?'#4be3ff':'#ffbd5e';const last=groups.at(-1);if(last&&last.color===color)last.points.push(p[i+1]);else groups.push({color,points:[p[i],p[i+1]]})}
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const g of groups){
  const path=()=>{ctx.beginPath();g.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))};
  ctx.shadowColor=g.color;
  for(const [alpha,size,blur] of [[.19,21,20],[.66,7,14],[1,2.7,4]]){ctx.globalAlpha=alpha;ctx.strokeStyle=size<3?'#fffce9':g.color;ctx.lineWidth=size*q;ctx.shadowBlur=blur*q;path();ctx.stroke()}
  ctx.globalAlpha=1;ctx.shadowBlur=0;
  if(!motion.matches){ctx.save();ctx.strokeStyle='#ffffffc4';ctx.lineWidth=1.6*q;ctx.setLineDash([3*q,22*q]);ctx.lineDashOffset=-(now/17)%25;path();ctx.stroke();ctx.restore()}
 }
 for(let j=1;j<p.length-1;j++){
  if((p[j-1][0]===p[j][0])!==(p[j][0]===p[j+1][0])){const [x,y]=p[j];const g=ctx.createRadialGradient(x,y,0,x,y,12*q);g.addColorStop(0,'#fffae3dd');g.addColorStop(.25,base+'88');g.addColorStop(1,base+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,12*q,0,Math.PI*2);ctx.fill()}
 }
 if(won&&burstAt&&!motion.matches&&now-burstAt<1300){
  const t=(now-burstAt)/1300,[gx,gy]=level.goal,x=(gx+.5)*cw,y=(gy+.5)*ch;
  ctx.fillStyle='#d7ffd4';ctx.shadowColor='#83ffc0';ctx.shadowBlur=7*q;ctx.globalAlpha=(1-t)*.9;
  for(let i=0;i<22;i++){const a=i*2.39996,r=(.35+(i%5)/5)*t*cw*1.9;ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(.4,2.6*(1-t))*q,0,Math.PI*2);ctx.fill()}
  ctx.globalAlpha=1;ctx.shadowBlur=0;
 }
}
function animate(t){frame=0;if(!document.hidden){paint(t);if(!motion.matches)frame=requestAnimationFrame(animate)}}
function schedule(){if(frame)cancelAnimationFrame(frame);frame=0;if(!document.hidden&&!motion.matches)frame=requestAnimationFrame(animate);else paint(performance.now())}
document.addEventListener('visibilitychange',schedule);motion.addEventListener('change',schedule);window.addEventListener('resize',()=>paint(performance.now()));
const audio=$('bgm'),music=$('music'),audiofile=$('audiofile');let musicOn=false,localUrl='';
function showMusic(on){musicOn=on;music.textContent=on?'♫ 音樂：開':localUrl?'♫ 音樂：關':'♫ 本機配樂';music.setAttribute('aria-pressed',String(on))}
async function playMusic(){try{audio.volume=.35;await audio.play();showMusic(true)}catch{showMusic(false);music.textContent='♫ 無法播放音檔'}}
music.onclick=()=>{if(!localUrl){audiofile.click();return}if(musicOn){audio.pause();showMusic(false)}else playMusic()};
audiofile.onchange=()=>{const f=audiofile.files[0];if(!f)return;audio.pause();if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(f);audio.src=localUrl;playMusic()};
window.addEventListener('pagehide',()=>{audio.pause();showMusic(false)});
load(0);schedule();
