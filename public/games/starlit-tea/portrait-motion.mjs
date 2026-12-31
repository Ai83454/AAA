// Real-time local portrait deformation. Original artwork remains untouched.
// All landmarks use the native 720px-high portrait coordinates.
export const RIGS={
 herbalist:{size:[338,720],neck:[176,247],eyes:[[145.5,165,-.34,15,5.4],[193,149.5,-.24,15,4.9]],breath:4.5,sway:6.4,blink:3.8,hip:545},
 astronomer:{size:[401,720],neck:[203,228],eyes:[[179,125,-.31,15,4.6],[223,114,-.25,13,4.3]],breath:5.15,sway:7.1,blink:4.5,hip:550},
 librarian:{size:[342,720],neck:[174,244],eyes:[[175,156.5,.31,16,5.1],[215,172,.35,13.5,4.6]],breath:4.8,sway:6.8,blink:4.2,hip:550}
};
const TAU=2*Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export function pose(rig,t,start,reactAt,mood,blinkAt){
 const age=Math.max(0,(t-start)/1000), breath=(1-Math.cos(age/rig.breath*TAU))/2,sway=Math.sin(age/rig.sway*TAU),secondary=Math.sin((age-.38)/rig.sway*TAU);
 const b=(t-blinkAt)/1000;let blink=0;
 // A quick close, very brief hold, and softer reopening.
 if(b>=0&&b<.25)blink=b<.085?smooth(b/.085):b<.115?1:1-smooth((b-.115)/.135);
 const a=(t-reactAt)/1000,env=a>=0&&a<1.65?Math.sin(Math.PI*a/1.65)**2:0;
 const nod=mood==='warm'?env*Math.sin(a*TAU/.88)*3.7:env*Math.sin(a*TAU/1.3)*1.8;
 const tilt=env*(mood==='warm'?.012:-.016);
 const smile=mood==='warm'?env*.13:0;
 return{breath,sway,secondary,blink:Math.max(blink,smile),nod,tilt};
}
const bell=(x,c,r)=>Math.exp(-(((x-c)/r)**2));
function eyePatch(img,eye){
 const [x,y,angle,rx,h]=eye,mx=Math.ceil(rx+5),my=Math.ceil(h+10);
 const src=document.createElement('canvas'),dst=document.createElement('canvas');src.width=dst.width=mx*2;src.height=dst.height=my*2;
 const cx=src.getContext('2d');cx.translate(mx,my);cx.rotate(-angle);cx.drawImage(img,-x,-y);
 return{src,dst,c:dst.getContext('2d'),x,y,angle,rx,h,mx,my};
}
function paintEye(base,e,blink){
 const {src,dst,c,x,y,angle,rx,h,mx,my}=e;const w=src.width,H=src.height;c.clearRect(0,0,w,H);
 // Each narrow column compresses the painted eyelid toward the lower lash
 // line. The corners remain anchored, avoiding a rectangular face swap.
 for(let sx=0;sx<w;sx+=2){const sw=Math.min(2,w-sx),xx=sx+sw/2-mx;
  const k=blink*(1-smooth((Math.abs(xx)-rx*.52)/(rx+4-rx*.52)));
  const up=my-h+k*(2*h-1),low=my+h-k*.4;
  c.drawImage(src,sx,0,sw,my-h,sx,0,sw,up);
  c.drawImage(src,sx,my-h,sw,2*h,sx,up,sw,Math.max(.5,low-up));
  c.drawImage(src,sx,my+h,sw,H-my-h,sx,low,sw,H-low);
 }
 base.save();base.translate(x,y);base.rotate(angle);base.beginPath();base.ellipse(0,0,rx+4,my-1,0,0,TAU);base.clip();base.drawImage(dst,-mx,-my);base.restore();
}
function renderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('Canvas unavailable');
 const surface=document.createElement('canvas'),base=surface.getContext('2d');let img,rig,eyes,w,h;
 const rowStep=5;
 function position(y,v){
  const upper=1-smooth((y-(rig.hip-160))/210),chest=bell(y,rig.neck[1]+120,112),head=1-smooth((y-(rig.neck[1]-18))/72);
  const cloth=bell(y,rig.neck[1]+170,145),angle=v.sway*.009+v.tilt;
  return {x:v.sway*2.2*upper+(rig.neck[1]-y)*angle*head+v.secondary*1.45*cloth,
   y:y-v.breath*(4.6*upper+1.7*chest)+v.nod*head-v.secondary*.75*cloth,
   scale:1+.018*v.breath*chest+.004*v.secondary*cloth,shear:angle*head};
 }
 return{
  texture(a,r){img=a;rig=r;w=a.naturalWidth;h=a.naturalHeight;canvas.width=w+24;canvas.height=h+16;surface.width=w;surface.height=h;eyes=r.eyes.map(e=>eyePatch(a,e));},
  draw(v){if(!img)return;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
   let source=img;
   if(v.blink>.002){base.clearRect(0,0,w,h);base.drawImage(img,0,0);eyes.forEach(e=>paintEye(base,e,v.blink));source=surface;}
   for(let y=0;y<h;y+=rowStep){const sy=Math.min(rowStep,h-y),p=position(y,v),q=position(y+sy,v),dy=(q.y-p.y)/sy;
    ctx.setTransform(p.scale,p.shear,0,dy,12+p.x+(1-p.scale)*rig.neck[0],8+p.y-y*dy-p.shear*rig.neck[0]);
    // Overscan both edges using matching source pixels, so fractional
    // canvas transforms cannot leave a hairline gap between row bands.
    const startY=Math.max(0,y-2),endY=Math.min(h,y+sy+2);
    ctx.drawImage(source,0,startY,w,endY-startY,0,startY,w,endY-startY);
   }
   ctx.setTransform(1,0,0,1,0,0);
  }
 };
}
export function createPortraitMotion(img,canvas,wrap,button){
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let enabled=!reduced.matches,rig=RIGS.herbalist,render=null,active=false,id='',token=0,frame=0,last=0,start=0,blinkAt=0,reactAt=-1e9,mood='neutral',ready=false,hasArt=false;
 const images=new Map();
 let preference=null;try{preference=localStorage.getItem('starlit-motion');if(preference!==null)enabled=preference==='on'}catch{}
 const now=()=>performance.now();
 function label(){button.setAttribute('aria-pressed',String(enabled));button.textContent=enabled?'◉ 角色動態':'○ 角色靜態';}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
 function fallback(){wrap.dataset.motion=enabled?'fallback':'off';canvas.hidden=true;img.classList.remove('is-rendered');}
 function mode(){label();if(!enabled||document.hidden){stop();if(!enabled)fallback();return}
  if(active&&ready&&render){wrap.dataset.motion='live';canvas.hidden=false;img.classList.add('is-rendered');if(!frame)frame=requestAnimationFrame(tick)}else fallback();}
 function tick(t){frame=0;if(!enabled||!active||!render||document.hidden)return;if(t-last>=30){
  if(t>blinkAt+350){blinkAt=t+(rig.blink*1000+Math.random()*1000); }
  const v=pose(rig,t,start,reactAt,mood,blinkAt);canvas.dataset.blink=String(Math.round(v.blink*100));canvas.dataset.breath=String(Math.round(v.breath*100));render.draw(v);last=t;
 }
 frame=requestAnimationFrame(tick);}
 function loadAsset(k){if(!images.has(k)){const a=new Image();a.src='./'+k+'.webp';images.set(k,a)}return images.get(k)}
 // Warm the remaining two standees so character changes have no stale-image gap.
 Object.keys(RIGS).forEach(loadAsset);
 function setCharacter(k,name){
  id=k;rig=RIGS[k];const current=++token;active=false;ready=false;stop();start=now();blinkAt=start+1900;reactAt=-1e9;mood='neutral';img.alt=name+'的原創角色立繪';
  const a=loadAsset(k);
  function show(){if(current!==token||!a.naturalWidth)return;img.src=a.src;hasArt=true;wrap.classList.remove('portrait-enter');void wrap.offsetWidth;wrap.classList.add('portrait-enter');
   try{if(!render)render=renderer(canvas);render.texture(a,rig);render.draw(pose(rig,now(),start,reactAt,mood,blinkAt));ready=true;active=true;mode()}catch{render=null;fallback();}}
  if(a.complete&&a.naturalWidth)show();else{if(!hasArt){img.src=a.src;}else{wrap.dataset.motion='loading';canvas.hidden=true;img.classList.add('is-rendered');}a.addEventListener('load',show,{once:true});a.addEventListener('error',()=>{if(current===token){img.src=a.src;fallback()}},{once:true})}
 }
 function react(good){reactAt=now();mood=good?'warm':'thoughtful';blinkAt=Math.min(blinkAt,reactAt+450);wrap.classList.remove('reaction-warm','reaction-thoughtful');void wrap.offsetWidth;wrap.classList.add(good?'reaction-warm':'reaction-thoughtful');}
 button.addEventListener('click',()=>{enabled=!enabled;preference=enabled?'on':'off';try{localStorage.setItem('starlit-motion',preference)}catch{}mode()});
 reduced.addEventListener?.('change',e=>{if(preference===null){enabled=!e.matches;mode()}});
 document.addEventListener('visibilitychange',mode);canvas.addEventListener('contextlost',e=>{e.preventDefault();stop();active=false;render=null;fallback()});
 canvas.addEventListener('contextrestored',()=>{if(id)setCharacter(id,img.alt.replace('的原創角色立繪',''))});
 label();return{setCharacter,react};
}
