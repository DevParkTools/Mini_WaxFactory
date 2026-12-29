'use strict';
let state='boot';
const screens={cover:$('scrCover'),slots:$('scrSlots'),title:$('scrTitle'),pause:$('scrPause'),result:$('scrResult'),error:$('scrError')};
let titleView='cover';
function showScreen(name){if(name==='title')name=titleView;for(const k in screens)screens[k].classList.toggle('on',k===name)}
const TRANS={boot:['intro','title','error'],intro:['title','error'],title:['play','intro','error'],play:['pause','result','title','error'],pause:['play','title','error'],result:['play','title','error'],error:['title']};
function setState(s){
if(state===s)return;
if(s!=='error'&&TRANS[state]&&TRANS[state].indexOf(s)<0)return;
const prev=state;
state=s;
$('hud').classList.toggle('on',s==='play'||s==='pause');
showScreen(s==='title'||s==='pause'||s==='result'||s==='error'||s==='intro'?s:'');
pointers.clear();holds.length=0;joyId=-1;joyX=joyY=0;knob.style.transform='translate(0,0)';keysDown.clear();kbHitDown=false;
bus.emit('state',s,prev);
}
function togglePause(){
if(adBusy||frozen)return;
if(state==='play')setState('pause');
else if(state==='pause')resumeGame();
}
function resumeGame(){
if(state!=='pause')return;
lastT=performance.now();
setState('play');
}

function ballCfg(i){
if(round.mode==='rush'){return{L:2,N:Math.min(14,8+i),R:1.2,seed:i+31,color:CONFIG.palette[(i*3+save.stats.rounds)%CONFIG.palette.length],hpMul:i===0?0.5:0.65,type:TYPES[(i+save.stats.rounds)%3],itemId:-1}}
if(round.mode==='boss'){const b=BOSS[round.boss];return{L:b.L,N:b.N,R:b.R,seed:100+round.boss,color:b.color,hpMul:b.hpMul,type:b.type,boss:round.boss,itemId:-1}}
const sets=round.tut?[{L:1,N:10,R:1.15,hp:0.6},{L:2,N:14,R:1.3,hp:0.8},{L:2,N:16,R:1.4,hp:1},{L:3,N:18,R:1.55,hp:1}]:[{L:2,N:12,R:1.2,hp:0.85},{L:2,N:14,R:1.3,hp:1},{L:2,N:16,R:1.4,hp:1},{L:3,N:18,R:1.55,hp:1.05}];
const sv0=sets[Math.min(i,3)],lb=round.tut?0:Math.min(2,Math.floor((curLv-1)/6)),sv={L:Math.min(4,sv0.L+(lb>=2&&i>=2?1:0)),N:sv0.N+lb*2,R:sv0.R+lb*0.05,hp:sv0.hp+lb*0.08};
return{L:sv.L,N:sv.N,R:sv.R,seed:i+1+(round.tut?0:10),color:CONFIG.palette[(i*3+save.stats.rounds)%CONFIG.palette.length],hpMul:sv.hp,type:TYPES[(i+save.stats.rounds)%3],itemId:-1};
}
let nextTimer=0,idleT=0,lastProgress=0;
function startRound(mode,boss){
if(state!=='title'&&state!=='result')return;
round.mode=mode||'normal';round.boss=boss||0;
round.tut=round.mode==='normal'&&save.stats.balls===0;
round.total=round.mode==='boss'?1:round.mode==='rush'?999:4;round.score=0;
$('hud').classList.toggle('rush',round.mode==='rush');rushHudUpdate(true);
round.gold=0;round.xp=0;round.cleared=0;round.idx=0;round.items.length=0;round.t=0;
rollOrder();
combo.val=0;combo.count=0;combo.fever=0;combo.max=0;
resetTools();
overlay('Menu',false);closeModal();
beginBall(0);
setState('play');
say(round.mode==='boss'?'bossIntro':round.mode==='rush'?'rushStart':'start');
if(round.tut)setTimeout(()=>{if(state==='play'&&round.tut&&round.idx===0)say('tut')},3800);
}
function beginBall(i){
round.idx=i;round.ballGold=0;
const cfg=ballCfg(i);
cfg.itemId=rollItem(cfg,i);
buildBall(cfg);
phase='break';phaseT=0;camBlend=0;timeCtl.slowT=0;fovPunch=0;
itemCard.classList.remove('on');
$('btnNext').classList.remove('on');
secShown=-1;updateBallTxt();
needResize=true;
toolHud();hudUpdate();
lastProgress=T;
}
function onBallCleared(){
phase='slow';phaseT=0;timeCtl.slowT=round.mode==='rush'?RUSH.slow:CONFIG.slowmo.time;
say('clear');
bus.emit('lastPiece');
}
function nextBall(){
if(phase!=='done')return;
if(round.idx+1>=round.total){endRound();return}
beginBall(round.idx+1);
}
function endRound(timeUp){
if(state!=='play')return;
save.stats.rounds++;
showResult(timeUp);
persist();
itemCard.classList.remove('on');
setState('result');
}
$('btnNext').addEventListener('click',nextBall);

function updatePhase(rdt,gdt){
if(phase==='slow'){
phaseT+=rdt;
fovPunch=lerp(fovPunch,1,Math.min(1,rdt*5));
if(phaseT>=(round.mode==='rush'?RUSH.slow:CONFIG.slowmo.time)){phase='reveal';phaseT=0;bus.emit('reveal')}
}else if(phase==='reveal'){
phaseT+=rdt;
fovPunch=lerp(fovPunch,0,Math.min(1,rdt*5));
camBlend=ease(clamp(phaseT/0.9,0,1));
const rvR=round.mode==='rush'?RUSH.rotate:CONFIG.reveal.rotate,k=clamp(phaseT/rvR,0,1);
const pop=ease(clamp(phaseT/0.6,0,1));
itemGroup.scale.setScalar(ball.R*lerp(0.28,0.52,pop));
itemGroup.rotation.y=ease(k)*TAU+phaseT*0.4;
itemGroup.position.y=ball.R+Math.sin(phaseT*2)*0.04*ball.R;
if(phaseT>=rvR){phase='done';phaseT=0;$('btnNext').classList.add('on');bus.emit('done')}
}else if(phase==='done'){
phaseT+=rdt;
itemGroup.rotation.y+=rdt*0.5;
itemGroup.position.y=ball.R+Math.sin((phaseT+(round.mode==='rush'?RUSH.rotate:CONFIG.reveal.rotate))*2)*0.04*ball.R;
if(phaseT>=(round.mode==='rush'?RUSH.auto:CONFIG.reveal.auto))nextBall();
}
}

function updateKicks(dt){
for(let i=kicks.length-1;i>=0;i--){
const c=kicks[i];
c.kick-=dt*7;
if(c.kick<=0){c.kick=0;c.mesh.scale.set(1,1,1);kicks[i]=kicks[kicks.length-1];kicks.pop();continue}
c.mesh.scale.setScalar(1+c.kick*0.06);
}
ball.squash=Math.max(0,ball.squash-dt*6);
}

function simulate(rdt){
timeCtl.slowT=Math.max(0,timeCtl.slowT-rdt);
const target=timeCtl.slowT>0?CONFIG.slowmo.scale:(timeCtl.photoSlow?0.3:1);
timeCtl.scale=lerp(timeCtl.scale,target,Math.min(1,rdt*10));
const gdt=rdt*timeCtl.scale;
T+=gdt;
kbAxes();
const jx=(joyX+kbX)*(S.joyInvert?-1:1),jy=joyY+kbY;
const rs=2.4*(S.sens/100)*rdt;
ball.yaw+=clamp(jx,-1,1)*rs;
ball.pitch=clamp(ball.pitch+clamp(jy,-1,1)*rs*0.7,-1.1,1.1);
if(phase==='break'&&state==='play'&&!frozen){
if(ball.attached.length===0&&ball.left!==0){ball.left=0;onBallCleared()}
drillTick(gdt);
comboUpdate(gdt);
if(T-lastProgress>20&&ball.attached.length){
lastProgress=T;
autoAssist();
}
idleT+=rdt;
}
updatePhase(rdt,gdt);
acc+=gdt;
let n=0;
while(acc>=CONFIG.step&&n<CONFIG.maxSteps){acc-=CONFIG.step;n++;stepPieces(CONFIG.step);stepDebris(CONFIG.step)}
if(n>=CONFIG.maxSteps)acc=0;
updateKicks(gdt);
ball.group.rotation.set(ball.pitch,ball.yaw,0);
const sq=ball.squash*0.045;
ball.group.scale.set(ball.R*(1+sq),ball.R*(1-sq*1.4),ball.R*(1+sq));
}
