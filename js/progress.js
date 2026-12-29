'use strict';
function vib(p){
if(!S.vibration||!canVib)return;
const n=performance.now();
if(n-lastVib<25)return;
lastVib=n;
try{navigator.vibrate(p)}catch(e){}
}

const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e};
const overlay=(name,on)=>$('scr'+name).classList.toggle('on',on);
function modal(title,body,btns,freeze){
$('mTitle').textContent=title;$('mBody').innerHTML=body;
const box=$('mBtns');box.innerHTML='';box.classList.toggle('many',btns.length>4);
for(let i=0;i<btns.length;i++){
const b=btns[i],e=el('button','btn '+(b.cls||''),b.label);
e.addEventListener('click',()=>{sfxClick();if(!b.keep)closeModal();if(b.fn)b.fn()});
box.appendChild(e);
}
if(freeze)frozen=true;
overlay('Modal',true);
}
function closeModal(){overlay('Modal',false);frozen=false}
const toastQ=[],toastEls=[];
let toastUntil=[0,0,0];
for(let i=0;i<3;i++){const e=el('div','toast');$('toasts').appendChild(e);toastEls.push(e)}
function toast(html,cls){if(round.mode==='rush'&&(state==='play'||state==='result'))return;if(toastQ.length<8)toastQ.push([html,cls||''])}
function toastTick(){
if(!toastQ.length)return;
const n=performance.now();
for(let i=0;i<3&&toastQ.length;i++){
if(n>toastUntil[i]){
const q=toastQ.shift(),e=toastEls[i];
e.className='toast on '+q[1];e.innerHTML=q[0];
toastUntil[i]=n+2100;
setTimeout(()=>{if(performance.now()>=toastUntil[i]-50)e.classList.remove('on')},2150);
}
}
}
function updateLv(){
const li=levelInfo();curLv=li.lv;
$('lvTxt').textContent=t('lv')+' '+li.lv;
$('lvChip').style.setProperty('--xp',(li.cur/li.need*100).toFixed(0)+'%');
}
function addXp(n){
const before=levelInfo().lv;
save.xp+=n;
const after=levelInfo().lv;
if(after>before){
for(let l=before+1;l<=after;l++){const g=100+l*30;save.gold+=g;toast('⬆️ '+t('lv')+' '+l+'! +'+g+' 🪙','lvl');if(l>=5)unlock('lv5');for(let q=0;q<TO.length;q++)if(CONFIG.tools[TO[q]].lv===l)toast('🛠️ '+t('toolOpen').replace('{tool}',tname(TO[q])),'lvl')}
sfxLevel();vib([20,40,20,40,60]);
}
updateLv();persist();checkAch();
}
function unlock(id){
if(save.ach[id])return;
save.ach[id]=true;
let a=null;
for(let i=0;i<ACH.length;i++)if(ACH[i].id===id)a=ACH[i];
if(!a)return;
save.gold+=a.g;
toast('🏆 '+a[S.lang]+' +'+a.g+' 🪙','ach');
sfxAch();persist();
}
function maxDur(k){return CONFIG.tools[k].dur*(1+0.2*(toolLv[k]-1))}
function repairTool(k){
broken[k]=false;dur[k]=maxDur(k);
if(curTool==='hand'){curTool=k}
toolHud();
toast('🔧 '+t('repaired').replace('{tool}',tname(k)),'ok');
sfxGold();persist();
}
function showRewardAd(placement){
return new Promise(resolve=>{
if(adBusy){resolve(false);return}
adBusy=true;auVol();
const scr=$('scrAd'),skip=$('adSkip'),claim=$('adClaim'),cnt=$('adCnt'),msg=$('adMsg');
let left=CONFIG.ad.seconds,dodge=0;
const lines=S.lang==='ko'?['어디를 누르시는 거죠?','잡을 수 있겠어요?','손이 조금 느리신데요.','광고는 끝까지 보셔야죠.']:['Where are you tapping?','Think you can catch me?','Slow fingers.','Ads are meant to be finished.'];
scr.classList.add('on');
claim.style.display='none';skip.style.display='';skip.style.left='';skip.style.top='';
cnt.textContent=left;msg.textContent='';
const mover=e=>{
e.preventDefault();e.stopPropagation();
dodge++;
skip.style.left=rnd(6,66)+'%';skip.style.top=rnd(14,78)+'%';
sfxBoing();msg.textContent=lines[dodge%lines.length];
};
skip.onpointerenter=mover;skip.onpointerdown=mover;skip.onclick=e=>e.preventDefault();
const iv=setInterval(()=>{
left--;cnt.textContent=Math.max(0,left);
if(left<=0){clearInterval(iv);skip.style.display='none';claim.style.display='';msg.textContent=t('adDone');sfxLevel()}
},1000);
claim.onclick=()=>{
scr.classList.remove('on');adBusy=false;auVol();
skip.onpointerenter=skip.onpointerdown=skip.onclick=claim.onclick=null;
resolve(true);
};
});
}
function brokenPopup(k){
if(adBusy||$('scrModal').classList.contains('on')||state!=='play')return;
const cost=40+20*toolLv[k];
modal(t('adTitle'),t('adAsk').replace('{tool}',tname(k)),[
{label:t('adWatch'),cls:'hot',fn:async()=>{frozen=true;const ok=await showRewardAd('repair_'+k);frozen=false;if(ok){save.stats.ads++;repairTool(k);unlock('ad')}}},
{label:t('adGold').replace('{g}',cost),fn:()=>{if(save.gold>=cost){save.gold-=cost;repairTool(k)}else toast(t('noGold'),'bad')}},
{label:t('adBare'),cls:'alt'}
],true);
}
bus.on('brokenTap',k=>brokenPopup(k));
bus.on('toolBroken',k=>{sfxBreak();vib([60,40,60]);unlock('broke');setTimeout(()=>brokenPopup(k),450)});

function todayStr(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const dailyReady=()=>save.daily.last!==todayStr();
function claimDaily(){
if(!dailyReady())return;
const y=new Date();y.setDate(y.getDate()-1);
const streak=save.daily.last===todayStr(y)?Math.min(save.daily.streak+1,9999):1;
const g=80+Math.min(streak,7)*40;
save.daily.last=todayStr();save.daily.streak=streak;save.gold+=g;checkAch();
addXp(30);persist();sfxLevel();
modal(t('dailyTitle'),t('dailyBody').replace('{n}',streak).replace('{g}',g),[{label:'OK',cls:'hot'}]);
refreshTitle();
}
