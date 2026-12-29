'use strict';
function showResult(timeUp){
$('scrResult').classList.remove('rush');
if(round.mode==='rush'){showRushResult();return}
$('resultTxt').innerHTML='';
const best=round.items.slice().sort((a,b)=>(b.rar-a.rar)||((b.isNew?1:0)-(a.isNew?1:0)))[0];
let h='';
if(best){
const d=ITEMS[best.id];
h+='<div class="bestcard" style="--rc:var(--r'+d.r+')"><div class="bt">'+t('best')+'</div><div class="ie">'+d.e+'</div><div class="in">'+d[S.lang]+'</div><div class="ir">'+RAR[d.r].s+' '+rarName(d.r)+(best.isNew?' <span class="nw">'+t('newTag')+'</span>':'')+'</div></div>';
}
h+='<div class="stats"><div>'+IC('coin','gold')+' +'+round.gold+'</div><div>'+IC('flame')+' '+t('comboMax')+' '+combo.max+'</div><div>'+IC('ball')+' '+t('clearedLbl')+' '+round.cleared+'/'+round.total+'</div><div>'+IC('star','gold')+' '+t('xpGain')+' +'+round.xp+'</div></div>';
if(round.order)h+='<div class="ordline">'+orderLine()+'</div>';
if(round.items.length){h+='<div class="chips">';for(let i=0;i<round.items.length;i++){const d=ITEMS[round.items[i].id];h+='<span class="ichip" style="--rc:var(--r'+d.r+')">'+d.e+'</span>'}h+='</div>'}
$('resultTxt').innerHTML=h;
say(round.gold>150?'good':'bad');
}

bus.on('ballBuilt',cfg=>{
setItem(cfg.itemId);
diskMesh.scale.setScalar(Math.max(1,cfg.R/1.5));
const tm=TYPEMAT[cfg.type||'soft'];
for(let l=0;l<MAXL;l++)for(let k=0;k<3;k++){const m=matSets[l][k];m.roughness=tm.r;m.clearcoat=tm.cc;m.opacity=tm.op-l*0.02;m.envMapIntensity=tm.env}
});
bus.on('gesture',()=>{auInit();auVol()});
bus.on('state',(s)=>{
auVol();
if(s==='pause')$('orderTxt').textContent=orderLine();
if(s==='title')refreshTitle();
if(s==='pause'&&AU.ctx&&AU.drill)AU.drill.g.gain.setTargetAtTime(0,AU.ctx.currentTime,0.02);
});
bus.on('hit',(tool,tk,ch)=>{
sfxHit(tk);vib(tool.vib);
save.stats.hits++;
if(save.stats.hits===1)unlock('hit');
if(combo.count>=20)unlock('combo20');if(combo.count>=40)unlock('combo40');orderHit();
if(save.stats.hits%25===0)persist();
});
bus.on('crack',()=>sfxCrack());
bus.on('detach',(ch,tool,clean)=>{
sfxDetach(clean);vib(clean?[8]:[14]);
save.stats.pieces++;
if(save.stats.pieces===1)unlock('piece');
{const od=round.order;if(od&&!od.done&&od.id==='tool'&&tool===CONFIG.tools[od.tool]){od.prog++;orderCheck()}}
addXp(1);
});
bus.on('shatter',()=>sfxShatter());
bus.on('gold',()=>sfxGold());
bus.on('fever',()=>{sfxFever();vib([20,30,20,30]);unlock('fever')});
bus.on('lastPiece',()=>{sfxSlow();vib([40,60,80])});
bus.on('reveal',()=>{
const id=ball.cfg.itemId,d=ITEMS[id],isNew=!save.dex[id];
save.dex[id]=(save.dex[id]||0)+1;
round.items.push({id,isNew,rar:d.r});
round.cleared++;
let g=RAR[d.r].gold*(isNew?2:1)+CONFIG.gold.clear,x=RAR[d.r].xp+20;
if(ball.cfg.boss!==undefined){g*=2;x*=2;save.stats.bosses[ball.cfg.boss]++;unlock('boss1')}
save.gold+=g;round.gold+=g;round.xp+=x;
save.stats.balls++;
orderReveal(d.r,isNew);
showItemCard(id,isNew);sfxReveal(d.r);vib(d.r>=2?[30,40,30,40,80]:[30,40,40]);
say(d.r===3?'legend':d.r>=1?'rare':isNew?'newf':'dup');
if(isNew){unlock('dex1');const n=dexCount();if(n>=10)unlock('dex10');if(n>=25)unlock('dex25');if(n>=40)unlock('dex40')}
if(d.r>=1)unlock('rare');if(d.r>=2)unlock('epic');if(d.r>=3)unlock('legend');
unlock('clear1');
if(save.stats.balls>=10)unlock('balls10');
if(!save.firstWin){save.firstWin=true;save.gold+=300;round.gold+=300;toast(t('firstBonus'),'lvl');x+=60}
toast('+'+g+' 🪙  +'+x+' XP','ok');
addXp(x);hudUpdate();checkAch();persist();
});

const FORT=["진품입니다. 냄새가 보증합니다.","굴릴 때 소리가 났던 이유를 찾았습니다.","3대째 굴려 온 가문의 보물로 추정됩니다.","감정가는 풀잎 두 장입니다.","코끼리가 삼킨 뒤 행방이 묘연하던 물건입니다.","가품입니다. 그런데 정이 들었습니다.","이걸 사흘 동안 굴렸습니다. 말리지 마세요.","박물관에서 연락이 왔고, 냄새 때문에 끊겼습니다.","공보다 비쌉니다. 공이 서운해합니다.","옆집 쇠똥구리가 자기 거라고 우깁니다.","보존 상태는 훌륭하고 위생 상태는 묻지 마세요.","아내에게는 비밀로 하기로 했습니다.","무게의 절반은 추억입니다.","개미 서른 마리가 매입 의사를 밝혔습니다.","용도는 모르지만 둥글지 않아 감점입니다.","언덕에서 놓쳤으면 큰일 날 뻔했습니다.","하마가 분실 신고를 한 물건입니다.","감정사가 말을 잃었습니다. 원래 말이 없습니다.","다시 넣어서 굴리는 편을 추천합니다.","평생 굴려도 하나 나올까 말까 합니다.","향이 깊습니다. 아주 깊습니다.","이 정도면 은퇴하고 굴 하나 살 수 있습니다.","파리들이 먼저 알아본 명품입니다.","주인을 찾습니다. 씻어서 가져가세요."];
function fortOf(id){return S.lang==='ko'?FORT[(id*7+3)%FORT.length]:''}
function quipShow(x){if(!x)return;const q=$('quip');q.textContent=x;q.classList.add('on');quipOn=true;quipT=3.6}
function quitIdx(id){return((id*29+round.score)%71)+29}
function wrapText(g,x,maxW){
const lines=[];let cur='';
const words=x.split(' ');
for(let i=0;i<words.length;i++){const tst=cur?cur+' '+words[i]:words[i];if(g.measureText(tst).width>maxW&&cur){lines.push(cur);cur=words[i]}else cur=tst}
if(cur)lines.push(cur);
return lines;
}
function bestRushItem(){return round.items.slice().sort((a,b)=>(b.rar-a.rar)||((b.isNew?1:0)-(a.isNew?1:0)))[0]}
const rushT=$('rushT'),rushS=$('rushS'),rushHud=$('rushHud');
let rushShown=-1,rushScoreShown=-1;
function rushHudUpdate(force){
if(round.mode!=='rush')return;
const left=Math.max(0,RUSH.sec-Math.floor(round.t));
if(force||left!==rushShown){rushShown=left;rushT.textContent=left;rushHud.classList.toggle('low',left<=10&&left>0)}
if(force||rushScoreShown!==round.score){rushScoreShown=round.score;rushS.textContent=round.score.toLocaleString()}
}
function rushAdd(n,pop){
round.score+=n;
rushHudUpdate();
if(pop){rushS.classList.remove('pop');void rushS.offsetWidth;rushS.classList.add('pop')}
}
function rushMul(){return(combo.fever>0?2:1)*(1+Math.min(2,combo.count/12))}
