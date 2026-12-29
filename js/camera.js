'use strict';
function kbAxes(){
kbX=(keysDown.has('right')?1:0)-(keysDown.has('left')?1:0);
kbY=(keysDown.has('down')?1:0)-(keysDown.has('up')?1:0);
}

document.addEventListener('touchmove',e=>{if(e.target&&e.target.closest&&e.target.closest('.panel'))return;e.preventDefault()},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('gesturechange',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});

let fitDist=8,camBlend=0,fovPunch=0,camPitchCur=CONFIG.camera.pitch,camPitchT=CONFIG.camera.pitch,camDistCur=1,camDistT=1;
const lookT=new THREE.Vector3();
function fitCamera(){
const aspect=camW/camH;
const vf=THREE.MathUtils.degToRad(CONFIG.camera.fov);
const need=ball.R*CONFIG.camera.fit;
const dV=need/Math.tan(vf/2);
const hf=2*Math.atan(Math.tan(vf/2)*aspect);
const dH=need/Math.tan(hf/2);
fitDist=Math.max(dV,dH);
}
let needResize=true,prCur=1,qTier='medium';
const QUAL={low:{pr:1,shadow:false,deb:'low',sm:512},medium:{pr:1.5,shadow:true,deb:'medium',sm:1024},high:{pr:2,shadow:true,deb:'high',sm:2048}};
function currentPR(){
const q=QUAL[qTier];
return clamp(Math.min(window.devicePixelRatio||1,q.pr,CONFIG.pixelRatioCap)*(S.res/100)*prAuto,CONFIG.pixelRatioMin,CONFIG.pixelRatioCap);
}
let prAuto=1;
function applyTier(){
const q=QUAL[qTier];
debCap=CONFIG.debris.cap[q.deb];
partMul=S.particles/100;
const sh=q.shadow&&S.shadows;
keyLight.castShadow=sh;
if(keyLight.shadow.mapSize.x!==q.sm){keyLight.shadow.mapSize.set(q.sm,q.sm);if(keyLight.shadow.map){keyLight.shadow.map.dispose();keyLight.shadow.map=null}}
needResize=true;
}
function resize(){
needResize=false;
const app=$('app');
camW=Math.max(1,app.clientWidth);camH=Math.max(1,app.clientHeight);
const r=canvas.getBoundingClientRect();rectL=r.left;rectT=r.top;
prCur=currentPR();
renderer.setPixelRatio(prCur);
renderer.setSize(camW,camH,false);
camera.aspect=camW/camH;
camera.updateProjectionMatrix();
fitCamera();
uiS=clamp(Math.min(camW,camH)/480,0.85,2);
app.style.setProperty('--s',uiS.toFixed(3));
applyJoy();
}
window.addEventListener('resize',()=>{needResize=true});
window.addEventListener('orientationchange',()=>{needResize=true;setTimeout(()=>{needResize=true},250);setTimeout(()=>{needResize=true},800)});
if(window.visualViewport)window.visualViewport.addEventListener('resize',()=>{needResize=true});
if(window.ResizeObserver)new ResizeObserver(()=>{needResize=true}).observe($('app'));

let shakeT=0;
function updateCamera(rdt){
shakeT+=rdt;
trauma=Math.max(0,trauma-rdt*2.4);
const sh=trauma*trauma*(S.shake/100)*CONFIG.camera.shake*ball.R;
const idle=0.012*(S.shake/100);
const nx=(Math.sin(shakeT*41)+Math.sin(shakeT*27.3))*sh+Math.sin(shakeT*0.7)*idle;
const ny=(Math.sin(shakeT*37.7)+Math.cos(shakeT*23.1))*sh+Math.cos(shakeT*0.9)*idle;
const portrait=camH>camW;
camPitchCur=lerp(camPitchCur,camPitchT,Math.min(1,rdt*5));camDistCur=lerp(camDistCur,camDistT,Math.min(1,rdt*5));
const dist=fitDist*lerp(1,CONFIG.reveal.zoom,camBlend)*camDistCur;
const p=camPitchCur;
const cy=ball.R*(portrait?0.62:0.9);
lookT.set(0,lerp(cy,ball.R,camBlend),0);
camera.position.set(lookT.x+nx,lookT.y+Math.sin(p)*dist+ny,lookT.z+Math.cos(p)*dist);
camera.lookAt(lookT);
const fov=CONFIG.camera.fov-fovPunch*6;
if(Math.abs(camera.fov-fov)>0.01){camera.fov=fov;camera.updateProjectionMatrix()}
}
