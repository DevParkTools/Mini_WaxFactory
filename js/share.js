'use strict';
const RANKT=[0,1500,3000,5000,8000,12000,18000];
const RANKN={ko:['알','애벌레','번데기','초보 굴림꾼','숙련 굴림꾼','굴림 명인','전설의 쇠똥구리'],en:['Egg','Grub','Pupa','Rookie Roller','Skilled Roller','Roll Master','Legendary Beetle']};
function rankOf(sc){let r=0;for(let i=0;i<RANKT.length;i++)if(sc>=RANKT[i])r=i;return r}
const chalScore=(()=>{const v=parseInt(new URLSearchParams(location.search).get('c'),10);return v>0&&v<=9999999?v:0})();
function shareUrl(){return location.href.split(/[?#]/)[0]+'?c='+round.score}
function shareText(){const b=bestRushItem();if(b&&fortOf(b.id))return t('shareText2').replace('{i}',ITEMS[b.id][S.lang]).replace('{f}',fortOf(b.id));return t('shareText').replace('{n}',round.score.toLocaleString()).replace('{r}',RANKN[S.lang][rankOf(round.score)])}
function drawCard(){
const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;
const g=c.getContext('2d'),ff=getComputedStyle(document.body).fontFamily;
const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#5a3414');bg.addColorStop(0.55,'#c07a2a');bg.addColorStop(1,'#ffd25e');
g.fillStyle=bg;g.fillRect(0,0,W,H);
g.globalAlpha=0.12;g.fillStyle='#fff';
for(let i=0;i<9;i++){g.beginPath();g.arc((i*197+90)%W,(i*311+140)%H,60+(i%4)*38,0,TAU);g.fill()}
g.globalAlpha=1;g.textAlign='center';
g.fillStyle='#ffd9a0';g.font='700 38px '+ff;g.fillText('B E E T L E   A P P R A I S A L',W/2,120);
g.fillStyle='#fff3d6';g.font='900 112px '+ff;g.fillText(t('title'),W/2,250);
g.font='800 44px '+ff;g.fillStyle='#ffe3a3';g.fillText(t('rushTitle'),W/2,320);
const best=bestRushItem();
const d=best?ITEMS[best.id]:null,col=d?RAR[d.r].c:'#9aa7b8';
g.fillStyle='rgba(60,34,10,.6)';g.beginPath();g.arc(W/2,560,230,0,TAU);g.fill();
g.lineWidth=14;g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=40;g.stroke();g.shadowBlur=0;
if(d){
g.font='270px '+ff;g.fillStyle='#fff';g.fillText(d.e,W/2,640);
g.font='900 62px '+ff;g.fillStyle=col;g.fillText(d[S.lang],W/2,882);
const fl=fortOf(best.id);
if(fl){g.font='700 46px '+ff;g.fillStyle='#fff3d6';const ls=wrapText(g,'“'+fl+'”',900);for(let i=0;i<ls.length&&i<3;i++)g.fillText(ls[i],W/2,958+i*62)}
g.font='800 40px '+ff;g.fillStyle='#ffd166';g.fillText(t('quitLbl').replace('{n}',quitIdx(best.id)),W/2,1170);
}
const rk=RANKN[S.lang][rankOf(round.score)];
g.font='900 54px '+ff;g.fillStyle='#fff';g.fillText(round.score.toLocaleString()+t('rushScore')+' · '+rk,W/2,1240);
g.font='700 34px '+ff;g.fillStyle='#ffe3a3';g.fillText(t('cardCta'),W/2,1305);
return c;
}
function cardBlob(){return new Promise(res=>drawCard().toBlob(res,'image/png'))}
function copyText(x){
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(x).then(()=>toast(t('linkCopied'),'ok'),()=>copyFallback(x))}
else copyFallback(x);
}
function copyFallback(x){
const ta=document.createElement('textarea');ta.value=x;ta.style.cssText='position:fixed;left:-999px;top:0';document.body.appendChild(ta);ta.select();
let ok=false;try{ok=document.execCommand('copy')}catch(e){}
document.body.removeChild(ta);
toast(t(ok?'linkCopied':'copyFail'),ok?'ok':'bad');
}
async function shareRush(){
const url=shareUrl(),txt=shareText();
try{
const blob=await cardBlob(),file=new File([blob],'waxball-'+round.score+'.png',{type:'image/png'});
if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:txt+' '+url});return}
}catch(e){if(e&&e.name==='AbortError')return}
if(navigator.share){try{await navigator.share({text:txt,url});return}catch(e){if(e&&e.name==='AbortError')return}}
copyText(txt+' '+url);
}
async function saveCard(){
const blob=await cardBlob(),a=document.createElement('a');
a.href=URL.createObjectURL(blob);a.download='waxball-'+round.score+'.png';
document.body.appendChild(a);a.click();document.body.removeChild(a);
setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function startRush(){
if(curSlot===0)replaceSave(defaultSave(),false);
startRound('rush');
}
$('btnRush').addEventListener('click',()=>{sfxClick();startRush()});
$('btnRushH').addEventListener('click',()=>{sfxClick();startRound('rush')});
$('btnShare').addEventListener('click',()=>{sfxClick();shareRush()});
$('btnCopy').addEventListener('click',()=>{sfxClick();copyText(shareText()+' '+shareUrl())});
$('btnSaveImg').addEventListener('click',()=>{sfxClick();saveCard()});
bus.on('detach',()=>{if(round.mode==='rush'&&state==='play')rushAdd(Math.round(10*rushMul()))});
bus.on('reveal',()=>{
if(round.mode!=='rush')return;
const it=round.items[round.items.length-1],d=ITEMS[it.id],b=Math.round(([150,500,1500,4000][d.r]*(it.isNew?1.5:1))+250);
rushAdd(b,true);
quipShow(fortOf(it.id));
});

bus.on('done',()=>{});
bus.on('frame',rdt=>{
toastTick();
drillAudio();
if(state==='play'&&(phase==='break'||round.mode==='rush')&&!frozen){
round.t+=rdt;
const s=Math.floor(round.t);
if(s!==secShown){secShown=s;updateBallTxt()}
if(!Versus.on&&round.t>(round.mode==='rush'?RUSH.sec:CONFIG.round.maxSec))timeUp();
}
});
let secShown=-1;
function timeUp(){
say('timeup');
round.t=0;
endRound(true);
}
$('btnBoss').addEventListener('click',()=>{sfxClick();bossPopup()});
$('btnWork').addEventListener('click',()=>{sfxClick();openMenu('tools')});
$('btnResWork').addEventListener('click',()=>{sfxClick();openMenu('tools')});
$('btnDexT').addEventListener('click',()=>{sfxClick();openMenu('dex')});
$('btnDaily').addEventListener('click',claimDaily);
$('btnSet').addEventListener('click',()=>{sfxClick();openSettings()});
$('btnPSet').addEventListener('click',()=>{sfxClick();openSettings()});
$('btnKeys').addEventListener('click',()=>{sfxClick();openKeys()});
$('btnPKeys').addEventListener('click',()=>{sfxClick();openKeys()});
$('btnPPhoto').addEventListener('click',()=>{sfxClick();startPhoto()});
$('setClose').addEventListener('click',()=>{sfxClick();closeSettings()});
$('keysClose').addEventListener('click',()=>{sfxClick();overlay('Keys',false)});
$('menuClose').addEventListener('click',()=>{sfxClick();overlay('Menu',false);hudUpdate()});

Object.assign(CONFIG,{limits:{lights:4,maxChunks:110},gov:{windowMs:2000,badRatio:1.5,goodRatio:1.12,downStep:0.12,upStep:0.08,upAfter:5}});
Object.assign(I18N.ko,{settings:'설정',set_master:'마스터 볼륨',set_bgm:'BGM 볼륨',set_sfx:'효과음 볼륨',set_vibration:'진동',set_quality:'그래픽 품질',set_fps:'프레임 제한',set_res:'해상도 스케일',set_shadows:'그림자',set_particles:'파티클 양',set_shake:'화면 흔들림',set_sens:'감도',set_joySize:'조이스틱 크기',set_joyX:'조이스틱 가로 위치',set_joyY:'조이스틱 세로 위치',set_joyInvert:'조이스틱 좌우 반전',set_oneHand:'한 손 모드',set_colorblind:'색약 모드',set_lang:'언어',set_showFps:'FPS 표시',g_sound:'사운드',g_graphics:'그래픽',g_control:'조작',g_access:'접근성 · 기타',g_keys:'PC 키 설정',g_data:'데이터',opt_low:'낮음',opt_medium:'보통',opt_high:'높음',opt_auto:'자동',opt_30:'30 FPS',opt_60:'60 FPS',opt_ko:'한국어',opt_en:'English',key_left:'왼쪽 회전',key_right:'오른쪽 회전',key_up:'위로 회전',key_down:'아래로 회전',key_hit:'타격 (꾹 누르면 드릴)',key_prev:'이전 도구',key_next:'다음 도구',key_pause:'일시정지',key_fs:'전체화면',pressKey:'키를 눌러줘...',keysReset:'키 기본값',photo:'촬영 모드',photoStart:'촬영 시작',resetData:'데이터 초기화',resetAsk:'진행 데이터와 설정이 전부 사라져. 진짜 지울래?',resetYes:'지울래',resetNo:'취소',exportSave:'세이브 내보내기',importSave:'세이브 가져오기',copied:'복사했어!',importOk:'가져왔어!',importFail:'세이브가 이상해서 못 읽었어',shortcuts:'단축키',keysTitle:'단축키 안내',keysExtra:'1~4 도구 선택 · 마우스 드래그 공 회전 · 클릭 타격 · P 촬영 모드',errTitle:'앗, 공이 언덕 아래로 굴러갔어',restart:'다시 시작',settingsBtn:'⚙ 설정',noVib:'이 기기는 진동을 지원하지 않아',pasteHere:'여기에 붙여넣기',photoExit:'나가기',guide:'9:16',angle:'각도',slow:'0.3x',tool:'도구'});
Object.assign(I18N.en,{settings:'Settings',set_master:'Master volume',set_bgm:'BGM volume',set_sfx:'SFX volume',set_vibration:'Vibration',set_quality:'Graphics quality',set_fps:'Frame limit',set_res:'Resolution scale',set_shadows:'Shadows',set_particles:'Particle amount',set_shake:'Screen shake',set_sens:'Sensitivity',set_joySize:'Joystick size',set_joyX:'Joystick X position',set_joyY:'Joystick Y position',set_joyInvert:'Invert joystick X',set_oneHand:'One-hand mode',set_colorblind:'Colorblind mode',set_lang:'Language',set_showFps:'Show FPS',g_sound:'Sound',g_graphics:'Graphics',g_control:'Controls',g_access:'Access and more',g_keys:'PC key bindings',g_data:'Data',opt_low:'Low',opt_medium:'Medium',opt_high:'High',opt_auto:'Auto',opt_30:'30 FPS',opt_60:'60 FPS',opt_ko:'한국어',opt_en:'English',key_left:'Rotate left',key_right:'Rotate right',key_up:'Rotate up',key_down:'Rotate down',key_hit:'Strike (hold to drill)',key_prev:'Previous tool',key_next:'Next tool',key_pause:'Pause',key_fs:'Fullscreen',pressKey:'Press a key...',keysReset:'Reset keys',photo:'Photo mode',photoStart:'Start photo mode',resetData:'Reset data',resetAsk:'All progress and settings will be wiped. Really?',resetYes:'Wipe it',resetNo:'Cancel',exportSave:'Export save',importSave:'Import save',copied:'Copied!',importOk:'Imported!',importFail:'That save looks broken',shortcuts:'Shortcuts',keysTitle:'Shortcuts',keysExtra:'1-4 pick tool · drag mouse to rotate ball · click to strike · P photo mode',errTitle:'The factory machine stopped',restart:'Restart',settingsBtn:'⚙ Settings',noVib:'This device has no vibration',pasteHere:'Paste here',photoExit:'Exit',guide:'9:16',angle:'Angle',slow:'0.3x',tool:'Tool'});
