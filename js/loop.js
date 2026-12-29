'use strict';
let acc=0;
function autoAssist(){
let best=null,bl=99;
for(let i=0;i<ball.attached.length;i++){const ch=ball.attached[i].userData.ch;if(ch&&ch.layer<bl){bl=ch.layer;best=ch}}
if(!best)return;
tmpV.copy(best.mesh.position);
detach(best,tmpV,CONFIG.tools.hand,'hand',false);
say('idle');
}

let lastT=performance.now(),running=true,fpsEMA=16.7,cpuEMA=0,cpuMax=0;
function frameLimitMs(){
if(S.fps==='30')return 1000/30;
if(S.fps==='60')return 1000/60;
return 0;
}
let lastRender=0;
function frame(now){
requestAnimationFrame(frame);
if(!running)return;
try{
const c0=performance.now();
const lim=frameLimitMs();
if(lim&&now-lastRender<lim-2)return;
const elapsed=now-lastT;
lastT=now;lastRender=now;
const rdt=Math.min(Math.max(elapsed/1000,0.0001),CONFIG.dtMax);
fpsEMA=lerp(fpsEMA,elapsed,0.05);
if(needResize)resize();
if(state==='play'||state==='title'||state==='intro'){
simulate(state==='play'?rdt:rdt*0.5);
}else if(state==='pause'){
}
if(state==='title'||state==='intro'){ball.yaw+=rdt*0.35}
if(state==='play')quipT-=rdt;
if(quipT<=0&&quipOn){quipEl.classList.remove('on');quipOn=false}
updateCamera(rdt);
syncDebris();
hudUpdate();
Look.step(rdt);
renderer.render(scene,camera);
Look.post();
bus.emit('frame',rdt,elapsed);
const cm=performance.now()-c0;
cpuEMA=lerp(cpuEMA,cm,0.05);if(cm>cpuMax)cpuMax=cm;
}catch(err){showError(err&&err.stack?err.stack:String(err))}
}

function showError(msg){
running=false;
const el=$('errTxt');if(el)el.textContent=String(msg).slice(0,600);
try{setState('error')}catch(_){showScreen('error')}
$('hud').classList.remove('on');
showScreen('error');
}
window.addEventListener('error',e=>{if(e&&e.message&&e.message!=='ResizeObserver loop limit exceeded')showError(e.message)});
window.addEventListener('unhandledrejection',e=>showError(e.reason&&e.reason.message?e.reason.message:String(e.reason)));
$('btnRestart').addEventListener('click',()=>{location.reload()});
