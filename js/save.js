'use strict';
const DEFAULT_KEYS=JSON.parse(JSON.stringify(S.keys));
const isNum=v=>typeof v==='number'&&isFinite(v);
const numIn=(v,a,b,d)=>isNum(v)?clamp(v,a,b):d;
function defaultSave(){const own=[],bs=[];for(let i=0;i<CONFIG.roomMax;i++)own.push(i===0?1:0);for(let i=0;i<CONFIG.bossMax;i++)bs.push(0);return{v:CONFIG.version,gold:0,xp:0,ts:0,tools:{hand:1,hammer:1,tweezers:1,drill:1,chisel:1,torch:1},dex:{},ach:{},rooms:{own,cur:0},stats:{rounds:0,balls:0,hits:0,pieces:0,bosses:bs,ads:0,orders:0},daily:{last:'',streak:0},firstWin:false,s:null}}
const memStore={}; let storageOK=true;
function storeGet(k){try{return window.localStorage.getItem(k)}catch(e){storageOK=false;return memStore[k]||null}}
function storeSet(k,v){memStore[k]=v;try{window.localStorage.setItem(k,v)}catch(e){storageOK=false}}
function storeDel(k){delete memStore[k];try{window.localStorage.removeItem(k)}catch(e){storageOK=false}}
function applySettings(o){
if(!o||typeof o!=='object')return;
for(const k in SCHEMA){
const sc=SCHEMA[k],v=o[k];
if(sc==='b'){if(typeof v==='boolean')S[k]=v}
else if(typeof sc[0]==='number'){if(isNum(v))S[k]=clamp(Math.round(v),sc[0],sc[1])}
else if(sc.indexOf(v)>=0)S[k]=v;
}
if(o.keys&&typeof o.keys==='object'){
const nk={},seen=new Set();
let ok=true;
for(const a in DEFAULT_KEYS){
const c=o.keys[a];
if(typeof c==='string'&&KEYCODE.test(c)&&!seen.has(c)){nk[a]=c;seen.add(c)}else{ok=false;break}
}
if(ok)S.keys=nk;
}
}
function sanitizeSave(o){
const d=defaultSave();
if(!o||typeof o!=='object'||o.v!==CONFIG.version)return null;
d.gold=Math.floor(numIn(o.gold,0,1e9,0));
d.xp=Math.floor(numIn(o.xp,0,1e8,0));
d.ts=numIn(o.ts,0,4e12,0);
if(o.tools&&typeof o.tools==='object')for(const k in d.tools)d.tools[k]=Math.round(numIn(o.tools[k],1,CONFIG.upgrade.maxLv,1));
if(o.dex&&typeof o.dex==='object')for(let i=0;i<CONFIG.dexMax;i++){const v=o.dex[i];if(isNum(v)&&v>0)d.dex[i]=Math.min(9999,Math.floor(v))}
if(o.ach&&typeof o.ach==='object')for(const k in o.ach)if(o.ach[k]===true&&/^[a-z0-9_]{1,20}$/.test(k))d.ach[k]=true;
if(o.rooms&&Array.isArray(o.rooms.own)){for(let i=0;i<CONFIG.roomMax;i++)d.rooms.own[i]=i===0?1:(o.rooms.own[i]?1:0);const c=Math.round(numIn(o.rooms.cur,0,CONFIG.roomMax-1,0));d.rooms.cur=d.rooms.own[c]?c:0}
if(o.stats&&typeof o.stats==='object'){for(const k of ['rounds','balls','hits','pieces','ads','orders'])d.stats[k]=Math.floor(numIn(o.stats[k],0,1e9,0));if(Array.isArray(o.stats.bosses))for(let i=0;i<CONFIG.bossMax;i++)d.stats.bosses[i]=Math.floor(numIn(o.stats.bosses[i],0,1e6,0))}
if(o.daily&&typeof o.daily==='object'){d.daily.last=typeof o.daily.last==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(o.daily.last)?o.daily.last:'';d.daily.streak=Math.floor(numIn(o.daily.streak,0,9999,0))}
d.firstWin=o.firstWin===true;
d.s=o.s&&typeof o.s==='object'?o.s:null;
return d;
}
let saveCorrupt=false,curSlot=0;
const slotKey=n=>CONFIG.saveKey+'.slot'+n;
function migrateLegacy(){
const old=storeGet(CONFIG.saveKey);
if(!old)return;
if(!storeGet(slotKey(1)))storeSet(slotKey(1),old);
if(!storeGet(CONFIG.settingsKey)){try{const o=JSON.parse(old);if(o&&o.s)storeSet(CONFIG.settingsKey,JSON.stringify(o.s))}catch(e){}}
storeDel(CONFIG.saveKey);
}
function readSlot(n){
const raw=storeGet(slotKey(n));
if(!raw)return{empty:true};
try{const d=sanitizeSave(JSON.parse(raw));if(d)return{d}}catch(e){}
return{bad:true};
}
migrateLegacy();
const save=defaultSave();
const S_DEFAULT=JSON.parse(JSON.stringify(S));
{const raw=storeGet(CONFIG.settingsKey);if(raw){try{applySettings(JSON.parse(raw))}catch(e){}}}
let saveTimer=0;
function settingsSnap(){const o={keys:S.keys};for(const k in SCHEMA)o[k]=S[k];return o}
function persistNow(){saveTimer=0;try{storeSet(CONFIG.settingsKey,JSON.stringify(settingsSnap()));if(curSlot>0){save.ts=Date.now();save.s=null;storeSet(slotKey(curSlot),JSON.stringify(save))}}catch(e){}}
function persist(){if(!saveTimer)saveTimer=setTimeout(persistNow,350)}
window.addEventListener('pagehide',()=>{if(saveTimer){clearTimeout(saveTimer);persistNow()}});
const xpNeed=l=>50+l*45;
function levelInfo(){let x=save.xp,l=1;while(l<99&&x>=xpNeed(l)){x-=xpNeed(l);l++}return{lv:l,cur:x,need:xpNeed(l)}}

const QUIP={
ko:{start:['자, 오늘도 흙 부수러 출근했냐','쇠똥구리 왔다. 근데 일은 네가 해'],first:['오 첫 타격부터 손맛 좋은데?','벌써 금 갔다 소질 있네'],combo:['콤보 이어진다 멈추면 죽는다','손가락 안 아프냐? 계속 해'],fever:['피버 타임! 다 부숴'],broken:['앗 도구가 부러졌네 싸게 샀나?'],clear:['마지막 조각이다… 숨 참아'],idle:['안 부수고 뭐 해? 흙 식는다','손 놓으면 쇠똥구리이 대신 부순다']},
en:{start:['Clocking in again? Bold move','Boss is here. You do the work'],first:['Nice first hit!','Already cracked. You got talent'],combo:['Combo going! Do not stop','Fingers tired yet? Keep going'],fever:['FEVER TIME! Smash it all'],broken:['Your tool snapped. Bargain bin?'],clear:['Last piece... hold your breath'],idle:['Why not smashing? Wax is cooling','Stop and the boss will do it']}
};
let quipT=0;
const quipEl=$('quip'); let quipOn=false;
function say(kind){const arr=QUIP[S.lang][kind]||QUIP.ko[kind];if(!arr)return;const el=$('quip');el.textContent=arr[(Math.random()*arr.length)|0];el.classList.add('on');quipOn=true;quipT=3.2}

const canvas=$('gl');
let renderer;
try{
renderer=new THREE.WebGLRenderer({canvas,antialias:Math.min(window.devicePixelRatio||1,2)<=1.5,powerPreference:'high-performance',alpha:false,stencil:false});
}catch(e){showError('WebGL: '+e.message)}
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
