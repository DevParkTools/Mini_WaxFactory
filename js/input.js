'use strict';
const holds=[];
let lastPX=0,lastPY=0,seenMouse=false;
let joyX=0,joyY=0,kbX=0,kbY=0;
function canPlay(){return state==='play'&&phase==='break'&&!frozen}
let frozen=false;
function pressAt(id,x,y){
if(pointers.has(id))releaseP(id);
if(!canPlay()){pointers.set(id,{id,x,y,lx:x,ly:y,mode:'rotate',acc:0,hold:false});return}
const hit=pick(x,y);
const p={id,x,y,lx:x,ly:y,mode:hit?'tool':'rotate',acc:0,hold:false};
pointers.set(id,p);
if(!hit){bus.emit('miss',x,y);return}
const tk=curTool,tool=CONFIG.tools[tk];
if(broken[tk])return;
if(tool.hold){p.hold=true;p.acc=tool.cd;holds.push(p);return}
if(T-toolCd[tk]<tool.cd)return;
toolCd[tk]=T;
strikeAt(hit,tool,tk,1);
}
function releaseP(id){const p=pointers.get(id);if(p&&p.hold){const i=holds.indexOf(p);if(i>=0)holds.splice(i,1)}pointers.delete(id)}
function moveP(id,x,y){
const p=pointers.get(id);
if(!p)return;
p.x=x;p.y=y;
if(p.mode==='rotate'){
const dx=x-p.lx,dy=y-p.ly;
const k=0.0085*(S.sens/100);
ball.yaw+=dx*k;ball.pitch=clamp(ball.pitch+dy*k*0.7,-1.1,1.1);
}
p.lx=x;p.ly=y;
}
function drillTick(dt){
if(!holds.length||!canPlay())return;
const tk=curTool,tool=CONFIG.tools[tk];
if(!tool.hold||broken[tk])return;
for(let i=0;i<holds.length;i++){
const p=holds[i];
p.acc+=dt;
let n=0;
while(p.acc>=tool.cd&&n<3){
p.acc-=tool.cd;n++;
const hit=pick(p.x,p.y);
if(hit)strikeAt(hit,tool,tk,1);
}
}
}

canvas.addEventListener('pointerdown',e=>{
if(e.button>0&&e.pointerType==='mouse')return;
e.preventDefault();
try{canvas.setPointerCapture(e.pointerId)}catch(_){}
lastPX=e.clientX;lastPY=e.clientY;seenMouse=true;
bus.emit('gesture');
pressAt(e.pointerId,e.clientX,e.clientY);
});
canvas.addEventListener('pointermove',e=>{
lastPX=e.clientX;lastPY=e.clientY;seenMouse=true;
moveP(e.pointerId,e.clientX,e.clientY);
});
const upH=e=>{releaseP(e.pointerId)};
canvas.addEventListener('pointerup',upH);
canvas.addEventListener('pointercancel',upH);
canvas.addEventListener('lostpointercapture',upH);
canvas.addEventListener('contextmenu',e=>e.preventDefault());

const joyEl=$('joy'),knob=$('knob');
let joyId=-1,joyCX=0,joyCY=0,joyR=1;
function joyMove(e){
let dx=(e.clientX-joyCX)/joyR,dy=(e.clientY-joyCY)/joyR;
const l=Math.hypot(dx,dy);
if(l>1){dx/=l;dy/=l}
joyX=Math.abs(dx)<0.12?0:dx;joyY=Math.abs(dy)<0.12?0:dy;
knob.style.transform='translate('+(dx*joyR*0.55)+'px,'+(dy*joyR*0.55)+'px)';
}
joyEl.addEventListener('pointerdown',e=>{
e.preventDefault();e.stopPropagation();
if(joyId!==-1)return;
joyId=e.pointerId;
try{joyEl.setPointerCapture(e.pointerId)}catch(_){}
const r=joyEl.getBoundingClientRect();
joyCX=r.left+r.width/2;joyCY=r.top+r.height/2;joyR=r.width/2;
bus.emit('gesture');
joyMove(e);
});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});
const joyUp=e=>{if(e.pointerId!==joyId)return;joyId=-1;joyX=0;joyY=0;knob.style.transform='translate(0,0)'};
joyEl.addEventListener('pointerup',joyUp);
joyEl.addEventListener('pointercancel',joyUp);
joyEl.addEventListener('lostpointercapture',joyUp);

const keysDown=new Set();
let kbHitDown=false;
function actionOf(code){
const k=S.keys;
for(const a in k)if(k[a]===code)return a;
if(code==='ArrowLeft')return 'left';if(code==='ArrowRight')return 'right';if(code==='ArrowUp')return 'up';if(code==='ArrowDown')return 'down';
if(/^Digit[1-9]$/.test(code))return 't'+code.charAt(5);
return null;
}
function kbAimXY(){
if(seenMouse)return;
projV.set(0,ball.R,0).project(camera);
lastPX=rectL+(projV.x*0.5+0.5)*camW;lastPY=rectT+(-projV.y*0.5+0.5)*camH;
}
window.addEventListener('keydown',e=>{
if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'))return;
if(bus.rebind&&bus.rebind(e))return;
const a=actionOf(e.code);
if(!a)return;
if(e.code==='Space'||a==='left'||a==='right'||a==='up'||a==='down')e.preventDefault();
bus.emit('gesture');
if(a==='pause'){if(!e.repeat)togglePause();return}
if(a==='fs'){if(!e.repeat)toggleFs();return}
if(e.repeat)return;
keysDown.add(a);
if(a==='hit'&&!kbHitDown){kbHitDown=true;kbAimXY();pressAt(-1,lastPX,lastPY)}
else if(a.length===2&&a.charAt(0)==='t'){const ti=+a.charAt(1)-1;if(TO[ti])selectTool(TO[ti])}
else if(a==='prev'||a==='next'){
let i=TO.indexOf(curTool);
for(let n=0;n<TO.length;n++){i=(i+(a==='next'?1:TO.length-1))%TO.length;if(!broken[TO[i]]&&!toolLocked(TO[i])){selectTool(TO[i]);break}}
}
});
window.addEventListener('keyup',e=>{
const a=actionOf(e.code);
if(!a)return;
keysDown.delete(a);
if(a==='hit'){kbHitDown=false;releaseP(-1)}
});
