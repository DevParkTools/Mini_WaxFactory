'use strict';
const KEY_ACTIONS=['left','right','up','down','hit','prev','next','pause','fs'];
let uiS=1;
function keyLabel(c){return c.replace(/^Key/,'').replace(/^Digit/,'').replace('Arrow','').replace('Escape','Esc')}
function saveCode(){
try{return btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({},save,{s:settingsSnap()})))))}catch(e){return ''}
}
function exportSave(){
const str=saveCode();
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(str).then(()=>toast(t('copied'),'ok')).catch(()=>showCode(str));
else showCode(str);
}
function showCode(str){
closeSettings();
modal(t('exportSave'),'<textarea class="xfer" id="xferBox" rows="4" readonly></textarea>',[{label:t('back'),cls:'alt'}]);
$('xferBox').value=str;$('xferBox').select();
}
function importSave(){
modal(t('importSave'),'<textarea class="xfer" id="xferBox" rows="4"></textarea>',[{label:t('importSave'),keep:true,fn:()=>{
let d=null;
try{d=sanitizeSave(JSON.parse(decodeURIComponent(escape(atob($('xferBox').value.trim())))))}catch(e){d=null}
if(!d){toast(t('importFail'),'bad');return}
replaceSave(d,false);closeModal();toast(t('importOk'),'ok');
}},{label:t('back'),cls:'alt'}]);
$('xferBox').placeholder=t('pasteHere');
}
function replaceSave(d,resetSettings){
save.gold=d.gold;save.xp=d.xp;save.ts=d.ts;
for(const k in save.tools)save.tools[k]=d.tools[k];
save.dex=d.dex;save.ach=d.ach;save.rooms=d.rooms;save.stats=d.stats;save.daily=d.daily;save.firstWin=d.firstWin;
if(resetSettings){const sd=JSON.parse(JSON.stringify(S_DEFAULT));for(const k in sd)S[k]=sd[k];save.s=null}
else if(d.s)applySettings(d.s);
if(!save.rooms.own[save.rooms.cur])save.rooms.cur=0;
resetTools();applyRoom(save.rooms.cur);applyRarColors();applyLang();updateLv();hudUpdate();toolHud();
applyTier();applyJoy();auVol();needResize=true;refreshTitle();persistNow();
}
function onSet(k){
if(k==='master'||k==='bgm'||k==='sfx')auVol();
else if(k==='shadows'||k==='particles')applyTier();
else if(k==='joySize'||k==='joyX'||k==='joyY'||k==='oneHand')applyJoy();
else if(k==='colorblind')applyRarColors();
else if(k==='lang'){applyLang();updateLv();updateBallTxt();if($('scrMenu').classList.contains('on'))renderMenu();refreshStaticText()}
else if(k==='vibration'&&S.vibration)vib(30);
persist();
}
function refreshStaticText(){
$('errTitle').textContent=t('errTitle');$('btnRestart').textContent=t('restart');
}
const joyEl2=$('joy');
function applyJoy(){
const app=$('app');
app.style.setProperty('--jz',(S.joySize/100).toFixed(2));
app.classList.toggle('oh',S.oneHand);
const sz=joyEl2.offsetWidth||118,W=camW,H=camH;
let x,y;
if(S.oneHand){x=W-sz-100*uiS;y=(H-sz-20)*Math.min(S.joyY,40)/100+14}
else{x=(W-sz-20)*S.joyX/100+10;y=(H-sz-20)*S.joyY/100+10}
joyEl2.style.left='calc(var(--sal) + '+Math.max(0,Math.round(x))+'px)';
joyEl2.style.bottom='calc(var(--sab) + '+Math.max(0,Math.round(y))+'px)';
}
function openSettings(){DPSettings.open()}
function closeSettings(){DPSettings.close()}
function openKeys(){
const box=$('keysBody');
let h='';
for(let i=0;i<KEY_ACTIONS.length;i++)h+='<div class="srow"><span>'+t('key_'+KEY_ACTIONS[i])+'</span><b class="kbd">'+keyLabel(S.keys[KEY_ACTIONS[i]])+'</b></div>';
h+='<p class="dim">'+t('keysExtra')+'</p>';
box.innerHTML=h;
overlay('Keys',true);
}
