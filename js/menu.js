'use strict';
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='play')setState('pause')}else{lastT=performance.now()}});
window.addEventListener('blur',()=>{if(state==='play')setState('pause')});
window.addEventListener('pagehide',()=>{if(state==='play')setState('pause')});

function fsSupported(){return!!(document.fullscreenEnabled||document.webkitFullscreenEnabled)}
function toggleFs(){
const d=document,el=document.documentElement;
if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}
else{const f=el.requestFullscreen||el.webkitRequestFullscreen;if(f)f.call(el)}
}
if(!fsSupported())$('btnFs').style.display='none';
$('btnFs').addEventListener('click',toggleFs);
$('btnPause').addEventListener('click',togglePause);
$('btnResume').addEventListener('click',resumeGame);
$('btnQuit').addEventListener('click',()=>{toTitle()});
$('btnToTitle').addEventListener('click',()=>{toTitle()});
$('btnAgain').addEventListener('click',()=>{startRound(round.mode,round.boss)});
$('btnStart').addEventListener('click',()=>{startRound('normal')});
function toTitle(){
titleView=curSlot>0?'title':'cover';
buildBall({L:2,N:14,R:1.3,seed:2,color:CONFIG.palette[4],hpMul:1,type:'soft'});
phase='break';camBlend=0;
setState('title');
refreshTitle();
}

function setTitleView(v){
titleView=v;
if(state==='title'){showScreen('title');if(v==='slots')renderSlots();else if(v==='title')refreshTitle()}
}
function fmtDate(ts){if(!ts)return'';const d=new Date(ts);return(d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function lvOf(xp){let x=xp,l=1;while(l<99&&x>=xpNeed(l)){x-=xpNeed(l);l++}return l}
function enterSlot(n){
if(saveTimer){clearTimeout(saveTimer);persistNow()}
const r=readSlot(n);
let d;
if(r.d)d=r.d;else{d=defaultSave();if(r.bad)toast(t('savedReset'),'bad')}
d.s=null;
curSlot=n;curTool='hand';
replaceSave(d,false);
setTitleView('title');
}
function deleteSlot(n){
storeDel(slotKey(n));
if(curSlot===n){curSlot=0;replaceSave(defaultSave(),false)}
renderSlots();
}
function IC(n,c){return'<svg class="ic'+(c?' '+c:'')+'"><use href="#i-'+n+'"/></svg>'}
const SLOTCOL=['#7fd0ff','#ffb36b','#c79bff'];
function renderSlots(){
const list=$('slotList');list.innerHTML='';
for(let n=1;n<=CONFIG.slots;n++){
const r=readSlot(n);
const card=el('div','slot'+(r.d?'':' empty'));
const main=el('button','slotmain');
let h='<span class="sn" style="color:'+SLOTCOL[(n-1)%3]+'">'+(r.d?IC('ball')+'<i>'+n+'</i>':IC('plus'))+'</span>';
if(r.d){const d=r.d;h+='<span class="sl">'+t('lv')+' '+lvOf(d.xp)+(curSlot===n?' · '+t('using'):'')+'</span><span class="sd">'+fmtDate(d.ts)+'</span><span class="ss">'+IC('coin','gold')+' '+d.gold+' · '+IC('book')+' '+Object.keys(d.dex).length+'/'+CONFIG.dexMax+' · '+IC('again')+' '+d.stats.rounds+'</span>'}
else if(r.bad)h+='<span class="sl">'+t('slotCorrupt')+'</span><span class="ss">'+t('slotNew')+'</span>';
else h+='<span class="sl">'+t('slotEmpty')+'</span><span class="ss">'+t('slotNew')+'</span>';
main.innerHTML=h;
main.addEventListener('click',()=>{sfxClick();enterSlot(n)});
card.appendChild(main);
if(!r.empty){
const del=el('button','btn alt sq slotdel',IC('trash'));
del.setAttribute('aria-label','delete');
del.addEventListener('click',e=>{e.stopPropagation();sfxClick();modal(t('slotDel'),t('slotDelAsk').replace('{n}',n),[{label:t('slotDel'),cls:'hot',fn:()=>deleteSlot(n)},{label:t('resetNo'),cls:'alt'}])});
card.appendChild(del);
}
list.appendChild(card);
}
}
$('btnPlay').addEventListener('click',()=>{sfxClick();setTitleView('slots')});
$('btnCSet').addEventListener('click',()=>{sfxClick();openSettings()});
$('btnCKeys').addEventListener('click',()=>{sfxClick();openKeys()});
$('btnSlots').addEventListener('click',()=>{sfxClick();if(saveTimer){clearTimeout(saveTimer);persistNow()}setTitleView('slots')});
$('btnSlotBack').addEventListener('click',()=>{sfxClick();setTitleView(curSlot>0?'title':'cover')});
function boot(){
const mem=navigator.deviceMemory||4,cores=navigator.hardwareConcurrency||4;
qTier=(mem<=3||cores<=4)?'low':((window.devicePixelRatio||1)>=3?'medium':'high');
if(/Android|iPhone|iPad/i.test(navigator.userAgent)&&qTier==='high')qTier='medium';
if(S.quality!=='auto')qTier=S.quality;
applyLang();
applyRarColors();
applyTier();
resize();
applyRoom(save.rooms.cur);
updateLv();
toTitle();
setState('title');
if(saveCorrupt)toast(t('savedReset'),'bad');
if(!storageOK)toast(t('saveFail'),'bad');
$('boot').classList.add('off');
window.__waxBoot=true;
lastT=performance.now();
requestAnimationFrame(frame);
}
Object.assign(CONFIG,{ad:{seconds:5},round:{maxSec:300}});
const RAR=[{c:'#9aa7b8',cb:'#b8c4d6',s:'●',gold:30,xp:20,w:60},{c:'#4da3ff',cb:'#56b4e9',s:'◆',gold:80,xp:40,w:28},{c:'#b05cff',cb:'#cc79a7',s:'★',gold:200,xp:80,w:10},{c:'#ffb020',cb:'#e69f00',s:'✦',gold:600,xp:160,w:2}];
const RARN={ko:['일반','레어','에픽','전설'],en:['Common','Rare','Epic','Legendary']};
const TOOLNAME={ko:{hand:'손',hammer:'망치',tweezers:'핀셋',drill:'드릴',chisel:'정',torch:'토치'},en:{hand:'Hand',hammer:'Hammer',tweezers:'Tweezers',drill:'Drill',chisel:'Chisel',torch:'Torch'}};
