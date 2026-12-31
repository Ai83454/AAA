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
const vertex=`attribute vec2 a; varying vec2 uv;
void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const fragment=`precision mediump float;
varying vec2 uv;
uniform sampler2D art;
uniform vec2 size, canvasSize, neck;
uniform vec4 eye1,eye2;
uniform vec2 eyeHeight;
uniform float hip,breath,sway,secondary,blink,nod,tilt;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float bell(float x,float c,float radius){float d=(x-c)/radius;return exp(-d*d);}
vec2 blinkEye(vec2 p,vec4 eye,float h){
 vec2 q=rot(p-eye.xy,-eye.z);
 float rx=eye.w, margin=h+9.;
 if(abs(q.x)>rx+4. || abs(q.y)>margin)return p;
 float k=blink*(1.-smoothstep(rx*.52,rx+4.,abs(q.x)));
 float upper=-h+k*(2.*h-1.0),lower=h-k*.4;
 float sy=q.y;
 if(q.y<upper)sy=mix(-margin,-h,clamp((q.y+margin)/(upper+margin),0.,1.));
 else if(q.y<=lower)sy=mix(-h,h,clamp((q.y-upper)/max(.35,lower-upper),0.,1.));
 else sy=mix(h,margin,clamp((q.y-lower)/(margin-lower),0.,1.));
 return eye.xy+rot(vec2(q.x,sy),eye.z);
}
void main(){
 vec2 p=vec2(uv.x,1.-uv.y)*canvasSize-vec2(12.,8.);
 // Lower body stays anchored at the counter. Deformation increases through
 // the chest/shoulders into a small, delayed neck and head motion.
 float upper=1.-smoothstep(hip-160.,hip+50.,p.y);
 float chest=bell(p.y,neck.y+120.,112.);
 float center=neck.x;
 float head=1.-smoothstep(neck.y-18.,neck.y+54.,p.y);
 float sides=smoothstep(48.,size.x*.43,abs(p.x-center));
 float cloth=bell(p.y,neck.y+170.,145.)*sides;
 p.x-=sway*2.2*upper + (p.x-center)*(.016*breath*chest) + secondary*1.65*cloth;
 p.y+=breath*(3.8*upper+1.3*chest) + secondary*.75*cloth;
 // Small neck-centered rotation rather than sliding the entire portrait.
 vec2 rel=p-neck;
 p=mix(p,neck+rot(rel,-(sway*.009+tilt)),head);
 p.y-=nod*head;
 // A local eyelid compression along each eye's natural slant; the face
 // and artwork never swap to an unrelated generated expression.
 p=blinkEye(p,eye1,eyeHeight.x);
 p=blinkEye(p,eye2,eyeHeight.y);
 vec2 tc=p/size;
 if(tc.x<0.||tc.x>1.||tc.y<0.||tc.y>1.){gl_FragColor=vec4(0.);return;}
 gl_FragColor=texture2D(art,tc);
}`;
function shader(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function renderer(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL unavailable');
 const p=gl.createProgram(),vs=shader(gl,gl.VERTEX_SHADER,vertex),fs=shader(gl,gl.FRAGMENT_SHADER,fragment);gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);gl.deleteShader(vs);gl.deleteShader(fs);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 const loc=Object.fromEntries(['art','size','canvasSize','neck','eye1','eye2','eyeHeight','hip','breath','sway','secondary','blink','nod','tilt'].map(k=>[k,gl.getUniformLocation(p,k)]));gl.uniform1i(loc.art,0);
 return{
  texture(img,rig){canvas.width=img.naturalWidth+24;canvas.height=img.naturalHeight+16;gl.viewport(0,0,canvas.width,canvas.height);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.uniform2f(loc.size,img.naturalWidth,img.naturalHeight);gl.uniform2f(loc.canvasSize,canvas.width,canvas.height);gl.uniform2fv(loc.neck,rig.neck);gl.uniform4fv(loc.eye1,rig.eyes[0].slice(0,4));gl.uniform4fv(loc.eye2,rig.eyes[1].slice(0,4));gl.uniform2f(loc.eyeHeight,rig.eyes[0][4],rig.eyes[1][4]);gl.uniform1f(loc.hip,rig.hip);},
  draw(v){for(const k of ['breath','sway','secondary','blink','nod','tilt'])gl.uniform1f(loc[k],v[k]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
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
  const v=pose(rig,t,start,reactAt,mood,blinkAt);canvas.dataset.blink=String(Math.round(v.blink*100));render.draw(v);last=t;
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
 document.addEventListener('visibilitychange',mode);canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();active=false;render=null;fallback()});
 canvas.addEventListener('webglcontextrestored',()=>{if(id)setCharacter(id,img.alt.replace('的原創角色立繪',''))});
 label();return{setCharacter,react};
}
