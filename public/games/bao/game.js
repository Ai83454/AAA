'use strict'
const $=s=>document.querySelector(s), c=$('canvas'),g=c.getContext('2d'),audio=$('audio')
const art=['town','cast'].map(name=>{let i=new Image();i.src=name+'.webp';return i})
let mode='title',clock=0,t=0,score=0,combo=0,best=0,chain=0,peak=0,wave=0,delay=0,shake=0,freeze=0,flash=0,player,foes=[],bits=[],labels=[],held={},fx,muted=false,paused=false,music=false
try{best=+localStorage.baoRecord||0}catch{}
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),{sin,cos,abs,PI}=Math
function beep(hz,end,len,vol=.045,type='sine'){
 if(!fx||muted)return
 let a=fx.createOscillator(),b=fx.createGain(),n=fx.currentTime
 a.type=type;a.frequency.setValueAtTime(hz,n);a.frequency.exponentialRampToValueAtTime(end,n+len)
 b.gain.setValueAtTime(vol,n);b.gain.exponentialRampToValueAtTime(.0001,n+len)
 a.connect(b).connect(fx.destination);a.start();a.stop(n+len)
}
function musicSync(){if(music&&!paused&&audio.src)audio.play().catch(()=>{$('#track').textContent='請按播放，或改選 MP3'});else audio.pause()}
$('#song').onclick=()=>{$('#sound').hidden=!$('#sound').hidden}
$('#close').onclick=()=>$('#sound').hidden=true
$('#file').onchange=e=>{let f=e.target.files[0];if(!f)return;if(audio.src)URL.revokeObjectURL(audio.src);audio.src=URL.createObjectURL(f);$('#track').textContent=f.name;music=true;$('#song').textContent='♫ 音樂';musicSync()}
$('#volume').oninput=e=>audio.volume=e.target.value/100
audio.volume=.65
$('#play').onclick=()=>{if(!audio.src)return $('#file').click();music=audio.paused;musicSync()}
$('#mute').onclick=()=>{$('#mute').textContent=(muted=!muted)?'音效 關':'音效 開'}
function pause(){if(mode!=='game')return;paused=!paused;held={};$('#pause').textContent=paused?'繼續':'暫停';musicSync()}
$('#pause').onclick=pause
onblur=()=>{held={};if(mode==='game'&&!paused&&$('#sound').hidden)pause()}
document.onvisibilitychange=()=>{if(document.hidden&&mode==='game'&&!paused)pause()}
function burst(x,y,n,col='#ffdb57'){
 for(let i=0;i<n;i++)bits.push({x,y,v:rand(-325,325),w:rand(-430,30),r:rand(3,12),life:rand(.25,.65),col:i%2?col:'#fff7db'})
}
function pop(x,y,s,col='#ffdf69',size=36){labels.push({x:clamp(x,155,1045),y,s,col,size,life:.85})}
const sets=[[6,6,6],[6,7,6,7],[7,6,7,6,6],[8,7,6]]
function serve(){
 wave++;delay=0;player.hp=Math.min(5,player.hp+1)
 sets[wave-1].forEach((kind,i)=>{
 let dir=i%2?1:-1,hp=kind===8?14:kind===7?4:3
 foes.push({kind,x:dir<0?-55-i*58:1255+i*58,hp,max:hp,dir:-dir,id:i,cool:.2,wind:0,stun:0,v:0,dead:0,hit:0})
 })
 pop(600,232,['餃子來找碴！','燒賣別燒我！','有餡公司','蒸的很生氣！'][wave-1],'#fff5c4',54)
}
function start(){
 if(!fx&&window.AudioContext)fx=new AudioContext();fx?.resume()
 mode='game';t=score=chain=combo=peak=wave=freeze=shake=flash=0;foes=[];bits=[];labels=[];held={}
 player={x:600,dir:1,hp:5,swing:0,cool:0,bun:0,rest:0,inv:0,jump:0,v:0,run:false}
 $('#menu').hidden=$('#sound').hidden=true;$('footer').hidden=$('#pause').hidden=false
 serve();beep(300,850,.23);musicSync()
}
$('#start').onclick=start
function finish(win){
 mode=win?'win':'lose';best=Math.max(best,score);try{localStorage.baoRecord=best}catch{}
 $('#menu').hidden=false;$('footer').hidden=$('#pause').hidden=true;$('#start').textContent=win?'再開一籠':'再戰一籠'
 beep(win?380:290,win?1100:70,.6);if(win)burst(600,320,64)
}
function press(k){
 if(mode!=='game'||paused)return
 held[k]=true
 if(k==='bun'&&!player.rest&&!player.bun){player.bun=.001;player.swing=0;beep(480,155,.12);burst(player.x,500,8)}
}
function release(k){held[k]=false;if(k==='bun'&&player?.bun&&!paused&&mode==='game')spring(false)}
const keys={a:'left',arrowleft:'left',d:'right',arrowright:'right',j:'hit',' ':'hit',k:'bun',s:'bun',arrowdown:'bun'}
onkeydown=e=>{if(e.key==='Escape'&&!e.repeat)pause();let k=keys[e.key.toLowerCase()];if(k&&mode==='game'){e.preventDefault();if(!e.repeat)press(k)}}
onkeyup=e=>{let k=keys[e.key.toLowerCase()];if(k)release(k)}
for(let k of ['left','right','hit','bun']){
 let el=$('#'+k);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);press(k)}
 el.onlostpointercapture=()=>release(k);el.oncontextmenu=e=>e.preventDefault()
}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);press('hit')};c.onlostpointercapture=()=>release('hit')
function hurt(f,dmg,force){
 let dir=Math.sign(f.x-player.x)||player.dir
 f.hp-=dmg;f.v=dir*force*(f.kind===8?.48:1);f.hit=.14;f.stun=dmg>1?.69:.145
 if(dmg>1)f.wind=0
 burst(f.x,450,11);shake=6;freeze=.04
 combo++;chain=1.65;peak=Math.max(peak,combo);score+=dmg*50+Math.min(combo,20)*5
 if(f.hp<=0){f.dead=.82;f.v=dir*610;score+=200;pop(f.x,355,['水餃了…','賣完啦！','我蒸服了！'][f.kind-6]);beep(630,1250,.2)}
}
function spring(perfect){
 let p=player
 if(!p.bun)return
 let power=perfect||p.bun>.54
 p.bun=0;p.rest=perfect?.6:1.15;p.jump=.52;p.inv=perfect?.85:.43;p.cool=.23
 for(let f of foes)if(!f.dead&&abs(f.x-p.x)<(perfect?390:power?280:185))hurt(f,perfect?5:power?2:1,640)
 flash=perfect?.55:.36;shake=perfect?14:7;burst(p.x,485,32,'#ff8664');beep(130,840,.32)
 pop(p.x,303,perfect?'完美翻蒸！':power?'包氣全開！':'啵！',perfect?'#ff8567':'#fff2ad',perfect?60:41)
}
function update(dt){
 t+=dt;let p=player
 for(let k of ['rest','cool','swing','inv','jump'])p[k]=Math.max(0,p[k]-dt)
 if((chain-=dt)<=0)combo=0
 if(p.bun){p.bun+=dt;if(p.bun>1.45)spring(false)}
 let dir=+!!held.right-!!held.left
 p.run=dir&&!p.bun;if(p.run)p.dir=dir
 p.x=clamp(p.x+(p.v+(p.run?dir*400:0))*dt,74,1126);p.v*=Math.exp(-9*dt)
 let live=foes.filter(f=>!f.dead),dist=f=>abs(f.x-p.x)
 if(held.hit&&!p.cool&&!p.bun){
 let f=live.sort((a,b)=>dist(a)-dist(b))[0]
 if(f&&dist(f)<196)p.dir=Math.sign(f.x-p.x)||p.dir
 p.swing=.18;p.cool=.31;p.x=clamp(p.x+18*p.dir,74,1126)
 let hit=false
 for(let a of live)if(dist(a)<(a.kind===8?185:156)&&(a.x-p.x)*p.dir>=-35){if(a.kind===8&&a.wind>0){beep(1150,920,.1);burst(a.x,390,4)}else hurt(a,1,230);hit=true}
 beep(hit?191:360,hit?49:118,.13,.09,'triangle')
 }
 for(let f of foes){
 if(f.dead){f.dead-=dt;f.x+=f.v*dt;continue}
 let king=f.kind===8
 f.hit-=dt;f.cool-=dt;f.stun-=dt
 f.x+=f.v*dt;f.v*=Math.exp(-6*dt)
 if(f.stun>0)continue
 if(f.wind>0){
 f.wind-=dt
 if(f.wind<=0){
 f.cool=king?.53:1.35;f.v=f.dir*(king?550:330)
 if(dist(f)<(king?218:157)){
 if(p.bun)spring(p.bun<.52)
 else if(!p.inv){p.hp-=king?2:1;p.inv=1.15;p.v=f.dir*510;combo=0;shake=12;burst(p.x,427,12,'#ff5943');beep(195,48,.29,.14,'sawtooth');if(p.hp<=0)return finish(false)}
 }
 }
 continue
 }
 f.dir=Math.sign(p.x-f.x)||1
 let d=dist(f),reach=king?165:94
 if(d<reach+16&&f.cool<=0){f.wind=f.total=king?.88:f.kind===7?.51:.69;beep(585,725,.09)}
 else if(d>reach)f.x+=dt*f.dir*(king?120:f.kind===7?181:116+wave*9)
 else if(d<reach-12)f.x-=dt*f.dir*120
 }
 foes=foes.filter(f=>f.hp>0||f.dead>0)
 if(!foes.length&&(delay+=dt)>.62){if(wave===4)finish(true);else serve()}
}
// DRAW
const rects=[[0,0,162,163],[167,0,159,162],[332,0,178,159],[0,192,166,131],[177,199,146,124],[332,162,172,150],[0,362,163,143],[164,348,147,156],[312,313,198,193]]
function paint(i,x,y,h,face=1,angle=0,scale=1){
 let [a,b,w,l]=rects[i],s=1254/510
 g.save();g.translate(x,y);g.rotate(angle);g.scale(face*scale,1/scale)
 g.drawImage(art[1],a*s,b*s,w*s,l*s,-h*w/l/2,-h,h*w/l,h);g.restore()
}
function oval(x,y,w,h,color){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()
}
function label(str,x,y,size,color='#fff3cc',border=6,line='#421d14'){
 g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';g.font='1000 '+size+'px "Microsoft JhengHei","Noto Sans TC",system-ui,sans-serif'
 g.lineWidth=border;g.strokeStyle=line;if(border)g.strokeText(str,x,y)
 g.fillStyle=color;g.fillText(str,x,y)
}
function pill(x,y,w,h,color){
 g.fillStyle=color;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h/2);g.fill()
}
function show(){
 g.save();g.translate(600,185+sin(clock*2)*5);g.rotate(-.047)
 let title=mode==='title'?'包子別裝蒜':mode==='win'?'包你贏啦':'蒸的累了'
 ;[...title].forEach((s,i)=>{
 let x=(i-(title.length-1)/2)*133,y=(x*x)*.00029
 g.save();g.translate(x,y);g.rotate(x*.00042+sin(clock*3+i)*.024)
 label(s,0,9,134,'#57230e',31,'#fff4c8')
 label(s,0,9,134,'#652310',23)
 label(s,0,0,134,i<2?'#ffd852':'#ff5934',14)
 g.restore()
 })
 g.restore()
 const win=mode==='win',intro=mode==='title'
 pill(600,319,560,52,'#472016')
 label(intro?'✦   點 心 街  •  功 夫 大 會   ✦':'得分 '+score+'   ｜   最高 '+best+'   ｜   '+peak+' 連擊',600,319,26,'#ffe9a6',0)
 for(let [i,x,h,d] of [[6,151,134,1],[7,323,151,1],[8,975,197,-1],[intro?0:win?5:4,578,182,1]]){
 let u=clock*4+x,lift=Math.max(0,sin(u))*(i===5?68:12)
 oval(x,518,h*.49,12,'#8b451857')
 paint(i,x,519-lift,h,i>=6?-d:d,sin(u)*.048,1+cos(u)*.037)
 }
 pill(600,552,817,42,'#fff3cfed')
 label(intro?'A D 移動  ·  J 連拳  ·  看到紅色驚嘆號時按住 K，變包子反擊！':win?'點心街第一高手，今晚加菜！':'等對手頭上出現紅色驚嘆號，再按住裝包！',600,552,23,'#51240e',0)
}
function fight(){
 let p=player,x=p.x
 for(let f of foes){
 let king=f.kind===8,h=king?188:f.kind===7?119:108,y=509+f.id*9,u=t*12+f.id*2
 if(!f.dead)oval(f.x,y,h*.47,11,'#7c3d1c59')
 let jump=f.dead?230*sin((.82-f.dead)*PI/.82):f.wind?-5:abs(sin(u))*12
 if(f.wind>0&&!f.dead){
 let q=f.wind/f.total
 oval(f.x,y,king?202:142,19,'#ed282c42')
 label(q<.52?'！':king?'擋':'…',f.x,y-h-46,q<.52?57:32,q<.52?'#ff382a':'#ffe884',7)
 if(king)pill(f.x,y-125,198,25,'#6f2b13')
 }
 g.save()
 if(f.hit>0)g.filter='brightness(155%)'
 paint(f.kind,f.x,y-jump,h,-f.dir,f.dead?f.dir*(.82-f.dead)*10:f.wind?-f.dir*.18:sin(u)*.073,f.wind?1.14:f.hit>0?.88:1+cos(u)*.04)
 g.restore()
 if(king&&f.wind>0&&!f.dead){
 pill(f.x,y-142,208,29,'#6c2d14');pill(f.x,y-145,198,17,'#fbae45');pill(f.x,y-156,48,16,'#6c2d14')
 }
 if(!f.dead){pill(f.x,y-h-11,h*.68+6,12,'#542411');let w=h*.68*f.hp/f.max;pill(f.x-h*.34+w/2,y-h-11,w,6,'#ff6550')}
 }
 oval(x,530,70,13,'#783f1757')
 if(flash>0){
 let r=335*(1-flash/.56);g.strokeStyle='#fff4a6';g.lineWidth=flash*34
 g.beginPath();g.ellipse(x,496,r,r*.38,0,0,PI*2);g.stroke()
 }
 let leap=sin(p.jump/.52*PI)*128
 g.save();if(p.inv&&sin(t*36)>0)g.globalAlpha=.55
 let idx=p.bun?p.bun<.12?3:4:p.jump?5:p.swing?2:p.run?1:0
 paint(idx,x,532-leap-(p.run?abs(sin(t*16))*13:0),idx===4?100:idx===3?115:156,p.dir,p.run?p.dir*.09:p.jump?sin(p.jump*12)*.23:0,1+sin(t*(p.run?26:6))*.035+(p.bun?.1:0))
 g.restore()
 if(p.bun){pill(x,409,124,15,'#542411');pill(x,409,118*p.bun/1.45,9,p.bun<.52?'#64f4bd':'#f9b240')}
 pill(191,48,332,60,'#422418ef')
 for(let i=0;i<5;i++)label('♥',61+39*i,49,32,i<p.hp?'#ff7358':'#946655',0)
 label(score,290,48,26,'#ffdf8c',0)
 pill(596,47,194,55,'#422418ef');label('第 '+wave+' / 4 籠',596,47,27,'#ffedb6',0)
 if(combo>=2)label(combo+' 連擊！',128,129,41,'#ffdc53',8)
 if(wave===1&&t<7||wave===4&&delay===0&&foes.some(f=>f.kind===8&&f.x<220)){
 pill(600,123,588,44,'#fff5d5ed');label(wave===1?'按住 J 出拳，紅色 ！ 出現時按住 K 反擊':'大王蓋鍋時會擋拳，抓準 ！ 翻蒸反擊',600,123,24,'#582714',0)}
 $('#bun').textContent=p.rest?'冷卻 '+p.rest.toFixed(1):p.bun?'放開彈飛':'按住裝包'
 label('A / D   移動      J   出拳      K   裝包',535,622,23)
}
let last=0
function frame(now){
 let dt=Math.min(.04,(now-last)/1000);last=now
 if(!paused){
 clock+=dt;freeze-=dt
 if(mode==='game'&&freeze<=0)update(dt)
 shake*=Math.exp(-12*dt);flash=Math.max(0,flash-dt)
 }
 g.setTransform(1.2,0,0,1.2,0,0)
 g.save();g.translate(rand(-shake,shake),rand(-shake,shake))
 g.drawImage(art[0],-14+sin(clock*.45)*5,-10,1228,695)
 for(let i=0;i<37;i++){
 let x=((i*149+clock*47)%1290)-45+25*sin(i+clock),y=(i*241+clock*(36+i%5*9))%710
 g.save();g.translate(x,y);g.rotate(i+clock*2);oval(0,0,4+3*sin(clock+i),3,i%2?'#ff9d9e':'#ffd4c9');g.restore()
 }
 if(mode==='game')fight();else show()
 for(let b of bits){if(!paused){b.life-=dt;b.x+=b.v*dt;b.y+=b.w*dt;b.w+=950*dt}oval(b.x,b.y,b.r,b.r*.75,b.col)}
 bits=bits.filter(b=>b.life>0)
 if(mode==='game')for(let b of labels){
 if(!paused)b.life-=dt
 g.globalAlpha=clamp(b.life*4,0,1);label(b.s,b.x,b.y-53*(.85-b.life),b.size,b.col,8);g.globalAlpha=1
 }
 labels=labels.filter(b=>b.life>0)
 g.restore()
 if(paused){g.fillStyle='#34180399';g.fillRect(0,0,1200,675);label('暫停中',600,335,72)}
 requestAnimationFrame(frame)
}
Promise.all(art.map(i=>i.decode())).then(()=>{$('#start').disabled=false;$('#start').textContent='開 打  ▶';requestAnimationFrame(frame)}).catch(()=>$('#start').textContent='圖片未載入，請重新整理')
