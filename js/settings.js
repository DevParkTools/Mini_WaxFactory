'use strict';
const SET_UI=[
{g:'sound',items:[['master','range',0,100,5],['bgm','range',0,100,5],['sfx','range',0,100,5],['vibration','bool']]},
{g:'graphics',items:[['quality','sel',['auto','low','medium','high']],['fps','sel',['auto','30','60']],['res','range',50,100,5],['shadows','bool'],['particles','range',25,150,5],['shake','range',0,100,5]]},
{g:'control',items:[['sens','range',30,200,10],['joySize','range',60,140,5],['joyX','range',0,100,5],['joyY','range',0,100,5],['joyInvert','bool'],['oneHand','bool']]},
{g:'access',items:[['colorblind','bool'],['lang','sel',['ko','en']],['showFps','bool']]}
];
const KEY_ACTIONS=['left','right','up','down','hit','prev','next','pause','fs'];
let rebindAction=null,uiS=1;
function keyLabel(c){return c.replace(/^Key/,'').replace(/^Digit/,'').replace('Arrow','').replace('Escape','Esc')}
function renderSettings(){
const body=$('setBody');
body.innerHTML='<i></i>';
Versus.rotateButton('btn',body.firstChild);
for(let gi=0;gi<SET_UI.length;gi++){
const grp=SET_UI[gi];
body.appendChild(el('h3','sgh',t('g_'+grp.g)));
for(let i=0;i<grp.items.length;i++){
const it=grp.items[i],k=it[0],type=it[1];
if(k==='vibration'&&!canVib){body.appendChild(el('div','srow dis','<span>'+t('set_vibration')+'</span><small>'+t('noVib')+'</small>'));continue}
const row=el('div','srow','<span>'+t('set_'+k)+'</span>');
if(type==='range'){
const v=el('b','sv',String(S[k])),inp=el('input');
inp.type='range';inp.min=it[2];inp.max=it[3];inp.step=it[4];inp.value=S[k];
inp.addEventListener('input',()=>{S[k]=+inp.value;v.textContent=inp.value;onSet(k)});
row.appendChild(inp);row.appendChild(v);
}else if(type==='bool'){
const lab=el('label','sw'),inp=el('input');
inp.type='checkbox';inp.checked=!!S[k];
inp.addEventListener('change',()=>{S[k]=inp.checked;onSet(k);sfxClick()});
lab.appendChild(inp);lab.appendChild(el('i'));row.appendChild(lab);
}else{
const sel=el('select');
for(let o=0;o<it[2].length;o++){const op=el('option',null,t('opt_'+it[2][o]));op.value=it[2][o];if(S[k]===it[2][o])op.selected=true;sel.appendChild(op)}
sel.addEventListener('change',()=>{S[k]=sel.value;onSet(k)});
row.appendChild(sel);
}
body.appendChild(row);
}
}
body.appendChild(el('h3','sgh',t('g_keys')));
for(let i=0;i<KEY_ACTIONS.length;i++){
const a=KEY_ACTIONS[i];
const row=el('div','srow','<span>'+t('key_'+a)+'</span>');
const b=el('button','btn alt kb',rebindAction===a?t('pressKey'):keyLabel(S.keys[a]));
b.addEventListener('click',()=>{rebindAction=a;renderSettings()});
row.appendChild(b);body.appendChild(row);
}
const kr=el('button','btn alt',t('keysReset'));
kr.addEventListener('click',()=>{S.keys=JSON.parse(JSON.stringify(DEFAULT_KEYS));rebindAction=null;persist();renderSettings()});
body.appendChild(kr);
body.appendChild(el('h3','sgh',t('photo')));
const pb=el('button','btn',t('photoStart'));
pb.addEventListener('click',()=>{closeSettings();startPhoto()});
body.appendChild(pb);
if(curSlot>0){body.appendChild(el('h3','sgh',t('g_data')));
const xa=el('textarea','xfer');xa.placeholder=t('pasteHere');xa.rows=3;
const r1=el('div','row');
const eb=el('button','btn alt',t('exportSave'));
eb.addEventListener('click',()=>{
let str='';
try{str=btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({},save,{s:settingsSnap()})))))}catch(e){str=''}
xa.value=str;
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(str).then(()=>toast(t('copied'),'ok')).catch(()=>{});
else{xa.select();try{document.execCommand('copy');toast(t('copied'),'ok')}catch(e){}}
});
const ib=el('button','btn alt',t('importSave'));
ib.addEventListener('click',()=>{
let d=null;
try{d=sanitizeSave(JSON.parse(decodeURIComponent(escape(atob(xa.value.trim())))))}catch(e){d=null}
if(!d){toast(t('importFail'),'bad');return}
replaceSave(d,false);toast(t('importOk'),'ok');renderSettings();
});
r1.appendChild(eb);r1.appendChild(ib);
body.appendChild(r1);body.appendChild(xa);
const rb=el('button','btn hot',t('resetData'));
rb.addEventListener('click',()=>{
modal(t('resetData'),t('resetAsk'),[{label:t('resetYes'),cls:'hot',fn:()=>{replaceSave(defaultSave(),false);renderSettings()}},{label:t('resetNo'),cls:'alt'}]);
});
body.appendChild(rb);}
}
bus.rebind=e=>{
if(!rebindAction)return false;
e.preventDefault();
if(e.code!=='Escape'&&KEYCODE.test(e.code)){
let other=null;
for(const a in S.keys)if(S.keys[a]===e.code&&a!==rebindAction)other=a;
if(other)S.keys[other]=S.keys[rebindAction];
S.keys[rebindAction]=e.code;
persist();
}
rebindAction=null;
renderSettings();
return true;
};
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
else if(k==='quality'||k==='shadows'||k==='particles'){if(k==='quality'&&S.quality!=='auto')qTier=S.quality;applyTier()}
else if(k==='res')needResize=true;
else if(k==='joySize'||k==='joyX'||k==='joyY'||k==='oneHand')applyJoy();
else if(k==='colorblind')applyRarColors();
else if(k==='lang'){applyLang();updateLv();updateBallTxt();renderSettings();if($('scrMenu').classList.contains('on'))renderMenu();refreshStaticText()}
else if(k==='showFps')fpsBox.style.display=S.showFps?'block':'none';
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
function openSettings(){renderSettings();overlay('Settings',true)}
function closeSettings(){overlay('Settings',false);rebindAction=null;persistNow()}
function openKeys(){
const box=$('keysBody');
let h='';
for(let i=0;i<KEY_ACTIONS.length;i++)h+='<div class="srow"><span>'+t('key_'+KEY_ACTIONS[i])+'</span><b class="kbd">'+keyLabel(S.keys[KEY_ACTIONS[i]])+'</b></div>';
h+='<p class="dim">'+t('keysExtra')+'</p>';
box.innerHTML=h;
overlay('Keys',true);
}
