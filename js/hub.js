'use strict';
function refreshTitle(){
$('cvBanner').innerHTML=chalScore>0?IC('bolt')+' '+t('chalBanner').replace('{n}',chalScore.toLocaleString()):'';
$('cvBanner').classList.toggle('on',chalScore>0);
$('btnRush').querySelector('span').textContent=t(chalScore>0?'rushAccept':'rushBtn');
$('btnDaily').style.display=dailyReady()?'':'none';
const li=levelInfo();
$('hubInfo').innerHTML=curSlot>0?IC('ball')+' '+t('slotName').replace('{n}',curSlot)+' · '+t('lv')+' '+li.lv+' · '+IC('coin','gold')+' '+save.gold:'';
}
function bossPopup(){
const lv=levelInfo().lv;
const btns=BOSS.map((b,i)=>({label:(lv>=b.lv?'':'🔒 ')+b[S.lang]+(lv>=b.lv?'':' ('+t('needLv').replace('{n}',b.lv)+')'),cls:lv>=b.lv?'hot':'alt',fn:()=>{if(lv>=b.lv)startRound('boss',i);else toast(t('needLv').replace('{n}',b.lv),'bad')}}));
btns.push({label:t('close'),cls:'alt'});
modal(t('bossPick'),'',btns);
}

let menuTab='tools';
function openMenu(tab){if(tab)menuTab=tab;renderMenu();overlay('Menu',true)}
function renderMenu(){
const tabs=$('menuTabs'),body=$('menuBody');
tabs.innerHTML='';body.innerHTML='';
['tools','rooms','dex','ach'].forEach(k=>{const b=el('button','btn tab'+(menuTab===k?' hot':' alt'),t('tab_'+k));b.addEventListener('click',()=>{sfxClick();menuTab=k;renderMenu()});tabs.appendChild(b)});
$('menuGold').textContent=save.gold;
if(menuTab==='tools')renderTools(body);else if(menuTab==='rooms')renderRooms(body);else if(menuTab==='dex')renderDex(body);else renderAch(body);
}
function upCost(lv){return Math.round(100*Math.pow(1.9,lv-1))}
function renderTools(body){
body.appendChild(el('p','dim',t('effect')));
for(let i=0;i<TO.length;i++){
const k=TO[i],lv=toolLv[k],max=lv>=CONFIG.upgrade.maxLv,cost=upCost(lv);
if(toolLocked(k)){body.appendChild(el('div','mrow','<span class="mic">🔒</span><div class="mtx"><b>'+tname(k)+'</b><small>'+t('needLv').replace('{n}',CONFIG.tools[k].lv)+'</small></div>'));continue}
const row=el('div','mrow','<span class="mic">'+CONFIG.tools[k].icon+'</span><div class="mtx"><b>'+tname(k)+' '+t('lv')+lv+'</b><small>'+TOOLDESC[S.lang][k]+'</small></div>');
const b=el('button','btn '+(max?'alt':'hot'),max?t('maxed'):t('buy')+' '+cost+'🪙');
if(!max)b.addEventListener('click',()=>{
if(save.gold<cost){toast(t('noGold'),'bad');return}
save.gold-=cost;toolLv[k]++;dur[k]=maxDur(k);broken[k]=false;sfxLevel();persist();toolHud();hudUpdate();checkAch();renderMenu();
});
row.appendChild(b);body.appendChild(row);
}
}
function renderRooms(body){
const lv=levelInfo().lv;
for(let i=0;i<ROOMS.length;i++){
const r=ROOMS[i],own=save.rooms.own[i];
const row=el('div','mrow','<span class="mic" style="background:#'+r.floor.toString(16).padStart(6,'0')+'">🏠</span><div class="mtx"><b>'+r[S.lang]+'</b><small>'+(own?'':r.cost+'🪙 · '+t('needLv').replace('{n}',r.lv))+'</small></div>');
let b;
if(own){const cur=save.rooms.cur===i;b=el('button','btn '+(cur?'alt':'hot'),cur?t('using'):t('use'));if(!cur)b.addEventListener('click',()=>{applyRoom(i);sfxClick();renderMenu()})}
else{b=el('button','btn '+(lv>=r.lv?'hot':'alt'),lv>=r.lv?t('unlock')+' '+r.cost+'🪙':'🔒');b.addEventListener('click',()=>{
if(lv<r.lv){toast(t('needLv').replace('{n}',r.lv),'bad');return}
if(save.gold<r.cost){toast(t('noGold'),'bad');return}
save.gold-=r.cost;save.rooms.own[i]=1;applyRoom(i);unlock('room');checkAch();sfxLevel();hudUpdate();renderMenu();
})}
row.appendChild(b);body.appendChild(row);
}
}
function renderDex(body){
body.appendChild(el('p','dim',t('dexCount')+' '+dexCount()+'/'+CONFIG.dexMax));
const grid=el('div','dgrid');
const info=el('div','dinfo','');
for(let i=0;i<ITEMS.length;i++){
const d=ITEMS[i],have=!!save.dex[i];
const c=el('button','dcell r'+d.r+(have?'':' no'),have?'<span class="de">'+d.e+'</span><span class="dn">'+d[S.lang]+'</span><span class="ds">'+RAR[d.r].s+'</span>':'<span class="de">?</span><span class="ds">'+RAR[d.r].s+'</span>');
c.addEventListener('click',()=>{sfxClick();info.innerHTML=have?'<b style="color:var(--r'+d.r+')">'+RAR[d.r].s+' '+rarName(d.r)+'</b> '+d.e+' '+d[S.lang]+' · x'+save.dex[i]:'#'+(i+1)+' ? '+RAR[d.r].s+' '+rarName(d.r)});
grid.appendChild(c);
}
body.appendChild(grid);body.appendChild(info);
}
function renderAch(body){
for(let i=0;i<ACH.length;i++){
const a=ACH[i],ok=!!save.ach[a.id];
body.appendChild(el('div','mrow'+(ok?' ok':''),'<span class="mic">'+(ok?'🏆':'🔒')+'</span><div class="mtx"><b>'+a[S.lang]+'</b><small>+'+a.g+' 🪙</small></div>'));
}
}

const itemCard=$('itemCard');
function showItemCard(id,isNew){
const d=ITEMS[id];
itemCard.style.setProperty('--rc','var(--r'+d.r+')');
itemCard.innerHTML='<div class="ie">'+d.e+'</div><div class="in">'+d[S.lang]+'</div><div class="ir">'+RAR[d.r].s+' '+rarName(d.r)+(isNew?' <span class="nw">'+t('newTag')+'</span>':'')+'</div>';
itemCard.classList.add('on');
}
function updateBallTxt(){
const mx=round.mode==='rush'?RUSH.sec:CONFIG.round.maxSec,tm=Math.max(0,mx-Math.floor(round.t)),mm=Math.floor(tm/60),ss=tm%60;
const ty=ball.cfg?TYPENAME[S.lang][ball.cfg.type]:'';
if(round.mode==='rush'){ballTxt.textContent=t('ballWord')+' '+(round.idx+1);rushHudUpdate();return}
ballTxt.textContent=(round.mode==='boss'?'👑 ':t('ballWord')+' ')+(round.idx+1)+'/'+round.total+' · '+ty+' · '+mm+':'+(ss<10?'0':'')+ss;
}
function showRushResult(){
$('scrResult').classList.add('rush');
const rb=parseInt(storeGet(RUSH.key),10)||0,isBest=round.score>rb;
if(isBest)storeSet(RUSH.key,String(round.score));
const best=round.items.slice().sort((a,b)=>(b.rar-a.rar)||((b.isNew?1:0)-(a.isNew?1:0)))[0];
let mx=0;for(let i=0;i<round.items.length;i++)mx=Math.max(mx,round.items[i].rar);
let h='<div class="rsc"><div class="rk">'+IC('medal')+' '+RANKN[S.lang][rankOf(round.score)]+'</div><div class="stars">'+IC('star').repeat(rankOf(round.score)+1)+'</div><div class="rs">'+round.score.toLocaleString()+'</div><div class="rl">'+t('rushScore')+'</div>';
h+=isBest?'<div class="nb">'+IC('trophy')+' '+t('newBest')+'</div>':'<div class="rl">'+t('bestScore').replace('{n}',rb.toLocaleString())+'</div>';
if(chalScore>0){const df=Math.abs(round.score-chalScore);h+='<div class="ch">'+(round.score>chalScore?t('chalWin'):t('chalLose')).replace('{n}',chalScore.toLocaleString()).replace('{d}',df.toLocaleString())+'</div>'}
h+='</div>';
if(best){const d=ITEMS[best.id],fl=fortOf(best.id);h+='<div class="bestcard" style="--rc:var(--r'+d.r+')"><div class="bt">'+t('best')+'</div><div class="ie">'+d.e+'</div><div class="in">'+d[S.lang]+'</div><div class="ir">'+RAR[d.r].s+' '+rarName(d.r)+(best.isNew?' <span class="nw">'+t('newTag')+'</span>':'')+'</div>'+(fl?'<div class="fort">“'+fl+'”</div><div class="quit">'+t('quitName')+'</div><div class="qg">'+IC('door')+'<div class="qb"><i style="width:'+quitIdx(best.id)+'%"></i></div><b>'+quitIdx(best.id)+'%</b></div>':'')+'</div>'}
h+='<div class="stats"><div>'+IC('ball')+' '+t('clearedLbl')+' '+round.cleared+'</div><div>'+IC('flame')+' '+t('comboMax')+' '+combo.max+'</div></div>';
if(round.items.length>1){h+='<div class="chips">';for(let i=0;i<round.items.length;i++){const dd=ITEMS[round.items[i].id];h+='<span class="ichip" style="--rc:var(--r'+dd.r+')">'+dd.e+'</span>'}h+='</div>'}
$('resultTxt').innerHTML=h;
say(round.score>=5000?'good':'bad');
}
