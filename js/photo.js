'use strict';
const photo={on:false,ang:0,guide:true};
const PHOTO_ANG=[{p:0.36,d:1},{p:1.15,d:0.92},{p:0.1,d:0.72}];
function startPhoto(){
if(state==='pause')resumeGame();
else if(state==='title')startRound('normal');
if(state!=='play')return;
photo.on=true;
$('app').classList.add('photo');
$('safeFrame').style.display=photo.guide?'block':'none';
setPhotoAngle(0);
}
function exitPhoto(){
if(!photo.on)return;
photo.on=false;timeCtl.photoSlow=false;
$('app').classList.remove('photo');
setPhotoAngle(-1);
$('btnPSlow').classList.remove('hot');
}
function setPhotoAngle(i){
photo.ang=i;
const a=i<0?{p:CONFIG.camera.pitch,d:1}:PHOTO_ANG[i];
camPitchT=a.p;camDistT=a.d;
}
$('btnPAng').addEventListener('click',()=>{setPhotoAngle((photo.ang+1)%3);sfxClick()});
$('btnPSlow').addEventListener('click',()=>{timeCtl.photoSlow=!timeCtl.photoSlow;$('btnPSlow').classList.toggle('hot',timeCtl.photoSlow);sfxClick()});
$('btnPGuide').addEventListener('click',()=>{photo.guide=!photo.guide;$('safeFrame').style.display=photo.guide?'block':'none';sfxClick()});
$('btnPTool').addEventListener('click',()=>{
let i=TO.indexOf(curTool);
for(let n=0;n<TO.length;n++){i=(i+1)%TO.length;if(!broken[TO[i]]&&!toolLocked(TO[i])){selectTool(TO[i]);break}}
sfxClick();
});
$('btnPExit').addEventListener('click',()=>{exitPhoto();sfxClick()});
window.addEventListener('keydown',e=>{
if(e.code==='KeyP'&&!e.repeat&&e.target.tagName!=='INPUT'&&e.target.tagName!=='TEXTAREA'){if(photo.on)exitPhoto();else if(state==='play')startPhoto()}
else if(e.code==='Escape'&&photo.on&&!rebindAction){exitPhoto();e.stopImmediatePropagation()}
else if((e.key==='?'||e.code==='KeyH')&&state!=='play'&&e.target.tagName!=='INPUT'&&e.target.tagName!=='TEXTAREA')openKeys();
},true);

let wl=null;
function wlRequest(){
if(!('wakeLock' in navigator)||wl)return;
navigator.wakeLock.request('screen').then(l=>{wl=l;l.addEventListener('release',()=>{wl=null})}).catch(()=>{wl=null});
}
function wlRelease(){if(wl){wl.release().catch(()=>{});wl=null}}
document.addEventListener('visibilitychange',()=>{
if(document.hidden){wlRelease();if(AU.ctx&&AU.ctx.state==='running')AU.ctx.suspend().catch(()=>{})}
else{if(state==='play')wlRequest();if(AU.ctx&&AU.ctx.state==='suspended'&&state!=='pause')AU.ctx.resume().catch(()=>{})}
});
