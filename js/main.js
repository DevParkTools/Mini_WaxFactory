'use strict';
bus.on('state',(s,prev)=>{
if(s==='play')wlRequest();else wlRelease();
if(s!=='play'&&photo.on)exitPhoto();
if(s==='pause'||s==='play'||s==='title'){if(AU.ctx&&AU.ctx.state==='suspended'&&!document.hidden)AU.ctx.resume().catch(()=>{})}
});

const fpsBox=$('fpsBox');
let govT=0,govBad=0,govGood=0,fpsShowT=0;
bus.on('frame',(rdt,elapsed)=>{
if(S.showFps){
fpsShowT+=rdt;
if(fpsShowT>0.5){
fpsShowT=0;
const ri=renderer.info;
fpsBox.textContent=Math.round(1000/fpsEMA)+' fps | '+qTier+' x'+prCur.toFixed(2)+(debugOn?' | dc '+ri.render.calls+' tri '+ri.render.triangles+' deb '+debN:'');
}
}
if(state!=='play'&&state!=='title')return;
govT+=elapsed;
if(govT<CONFIG.gov.windowMs)return;
govT=0;
const target=S.fps==='30'?33.3:16.7,G=CONFIG.gov;
if(fpsEMA>target*G.badRatio){
govGood=0;govBad++;
if(govBad>=2){
govBad=0;
if(prAuto>0.72){prAuto=Math.max(0.6,prAuto-G.downStep);needResize=true}
else if(S.quality==='auto'&&qTier!=='low'){qTier=qTier==='high'?'medium':'low';prAuto=0.9;applyTier()}
else if(prAuto>0.55){prAuto-=G.downStep;needResize=true}
}
}else if(fpsEMA<target*G.goodRatio){
govBad=0;govGood++;
if(govGood>=G.upAfter&&prAuto<1){govGood=0;prAuto=Math.min(1,prAuto+G.upStep);needResize=true}
}else{govBad=0;govGood=0}
});

const debugOn=new URLSearchParams(location.search).get('debug')==='1';
if(debugOn&&!new URLSearchParams(location.search).has('nopanel')){
const box=el('div','dbg');
box.innerHTML='<b>DEBUG</b>';
const add=(label,fn)=>{const b=el('button',null,label);b.addEventListener('click',e=>{e.stopPropagation();fn()});box.appendChild(b)};
add('+1000🪙',()=>{save.gold+=1000;hudUpdate();persist()});
add('+Lv',()=>{addXp(xpNeed(levelInfo().lv))});
add('rooms',()=>{save.rooms.own=[1,1,1];persist()});
add('God',()=>{debugGod=!debugGod;toast('God '+debugGod,'ok')});
add('fever',()=>{combo.val=100;comboAdd(1)});
add('hurt',()=>{for(let i=0;i<TO.length;i++)dur[TO[i]]=Math.min(dur[TO[i]],1);toolHud()});
for(let i=0;i<4;i++)add('ball'+(i+1),()=>{if(state!=='play')startRound('normal');beginBall(i)});
for(let i=0;i<3;i++)add('boss'+(i+1),()=>{if(state==='play'){round.mode='boss';round.boss=i;round.total=1;beginBall(0)}else startRound('boss',i)});
add('clear',()=>{let n=0;while(ball.attached.length&&n++<200)autoAssist()});
add('dex+',()=>{for(let i=0;i<40;i++)save.dex[i]=(save.dex[i]||0)+1;persist()});
document.getElementById('app').appendChild(box);
S.showFps=true;fpsBox.style.display='block';
}

Object.assign(I18N.ko,{
title:'쇠똥구리 감정소',tag:'단단한 공을 깨고, 안에 든 물건을 꺼내 모으는 공장입니다.',play:'게임 시작',start:'감정 시작',resume:'계속하기',pause:'일시정지',quit:'타이틀로',result:'정산',again:'한 판 더',next:'다음 공',ballWord:'공',
slotTitle:'세이브 슬롯',slotHint:'기록을 저장할 슬롯을 선택해 주세요.',slotEmpty:'빈 슬롯',slotNew:'새로 시작',slotDel:'삭제',slotDelAsk:'슬롯 {n}의 기록이 모두 지워지며 되돌릴 수 없습니다. 삭제할까요?',slotCorrupt:'손상된 데이터',back:'뒤로',slotChange:'슬롯 변경',slotName:'슬롯 {n}',slotRounds:'{n}회 감정',
toolOpen:'{tool} 사용 가능',ordTitle:'작업 의뢰서',ordDone:'의뢰서 완료',firstBonus:'🎉 첫 감정 완료 보너스 +300 🪙',
tab_rooms:'서식지',daily:'🎁 오늘의 이슬',dailyTitle:'오늘의 이슬',dailyBody:'{n}일 연속 방문입니다. +{g} 🪙 지급합니다.',
adTitle:'도구가 부러졌어요',adAsk:'광고를 보면 {tool}을(를) 새것으로 교체해 드립니다.',adWatch:'광고 보기',adGold:'{g} 🪙로 수리',adBare:'맨손으로 계속',repaired:'{tool} 교체 완료',noGold:'골드가 부족해요',
best:'이번 감정 최고의 발견',clearedLbl:'완료한 공',effect:'레벨당 데미지 +22% · 내구도 +20%',adLabel:'AD · 가짜 광고 (연출용)',adDone:'시청 완료. 보상을 받으세요.',adArt:'초강력 흙 용해기',adArt2:'지금 안 사면 후회합니다 (사실 아님)',skipHint:'터치하면 건너뜁니다',timeUp:'해 질 시간입니다',
saveFail:'저장소를 쓸 수 없어 임시 메모리로 진행합니다',savedReset:'저장 데이터가 손상되어 새로 시작합니다',loadingTxt:'공 굴려 오는 중...',
pressKey:'키를 눌러 주세요...',resetAsk:'이 슬롯의 진행 데이터가 모두 지워집니다. 계속할까요?',resetYes:'지우기',copied:'복사했어요',importOk:'가져왔어요',importFail:'세이브 형식이 올바르지 않아요',errTitle:'공이 언덕 아래로 굴러갔어요',noVib:'이 기기는 진동을 지원하지 않아요',keysExtra:'1~6 도구 선택 · 마우스 드래그로 공 회전 · 클릭으로 타격 · P 촬영 모드'
});
Object.assign(I18N.en,{
play:'Start',slotTitle:'Save Slots',slotHint:'Choose a slot to save your progress.',slotEmpty:'Empty slot',slotNew:'Start new',slotDel:'Delete',slotDelAsk:'Everything in slot {n} will be erased for good. Delete it?',slotCorrupt:'Corrupted data',back:'Back',slotChange:'Change slot',slotName:'Slot {n}',slotRounds:'{n} shifts',
toolOpen:'{tool} unlocked',ordTitle:'Work order',ordDone:'Order complete',firstBonus:'🎉 First shift bonus +300 🪙',tag:'Crack the wax, collect what is inside. A tidy little factory.',
resetAsk:'All progress in this slot will be wiped. Continue?',resetYes:'Wipe it'
});
Object.assign(QUIP.ko,{
start:['오늘도 출근하셨군요. 흙가 기다리고 있습니다.','작업 시작입니다. 손목 상태는 괜찮으신가요?','오늘 할당량은 공 네 개입니다.'],
first:['첫 타격, 느낌이 좋습니다.','금이 갔어요. 이제 시간문제입니다.'],
combo:['콤보가 이어지고 있어요. 리듬을 유지하세요.','좋은 흐름입니다. 멈추지 마세요.'],
fever:['피버 타임입니다. 지금이 수확기예요.'],
broken:['도구가 부러졌습니다. 품질 검수는 어디에…','내구도 관리도 업무의 일부예요.'],
clear:['마지막 조각입니다. 숨을 고르세요.'],
idle:['손이 멈췄어요. 흙가 식고 있습니다.','작업 중이시죠? 화면이 조용하네요.'],
tut:['아래 🔨 망치도 써 보세요. 한 방이 다릅니다.','핀셋은 금 간 조각을 깔끔하게 떼어내요.'],
newf:['도감에 새 항목이 추가됐어요.','처음 보는 물건이네요.'],
dup:['이미 가진 물건이에요. 재고가 늘었습니다.','익숙한 얼굴이네요.'],
rare:['레어 등급입니다. 오늘 운이 좋은데요.','품질 검수팀이 놀랄 만한 물건이에요.'],
legend:['전설 등급이에요. 이건 기록해 두어야 합니다.'],
bossIntro:['초대형 공입니다. 층이 꽤 두껍네요.','여러 겹이에요. 차근차근 벗기세요.'],
timeup:['해 질 시간입니다. 정산하겠습니다.'],
good:['오늘 성과가 훌륭했어요. 수당이 나옵니다.'],
bad:['아쉬운 하루였어요. 내일은 더 부숴 봐요.']
});
{
const IK=['한쪽만 남은 양말','건전지 없는 리모컨','먼지 뭉치 대장','꺾인 빨대','잃어버린 단추','꼬인 클립','반쪽 지우개','도토리 모자','정체불명 열쇠','출처 불명의 동전','닳아버린 칫솔','이빨 자국 난 연필','고무 오리','점 하나 모자란 주사위','식어버린 풍선껌','작은 머핀','짝 잃은 숟가락','작은 방울','주머니 속 돌멩이','화분 선인장','한 칸짜리 블록','칵테일 우산','장난감 눈알','별사탕','동그란 안경','기울어진 나침반','종이배','장난감 로켓','작은 해골','장난감 기차','모래시계','행운의 고양이','수정 구슬','기울어진 왕관','수상한 램프','소형 로봇','작은 보물상자','소형 비행접시','황금 오리','어린 진흙 드래곤'];
for(let i=0;i<IK.length;i++)ITEMS[i].ko=IK[i];
const AK={hit:'첫 타격',piece:'첫 조각 분리',dex1:'첫 발견',clear1:'첫 공 완료',combo20:'콤보 20',fever:'피버 돌입',broke:'도구 파손',ad:'광고 시청',rare:'레어 발견',epic:'에픽 발견',legend:'전설 발견',dex10:'도감 10종',dex25:'도감 25종',dex40:'도감 40종',balls10:'공 10공',boss1:'초대형 공 격파',room:'새 서식지 해금',lv5:'Lv5 달성'};
for(let i=0;i<ACH.length;i++)if(AK[ACH[i].id])ACH[i].ko=AK[ACH[i].id];
ROOMS[0].ko='대낮의 초원';
BOSS[0].ko='하마가 남긴 공';BOSS[1].ko='코뿔소표 겹겹공';BOSS[2].ko='코끼리의 역작';BOSS[3].ko='매머드 화석공';BOSS[4].ko='용암 멧돼지공';BOSS[0].en='Hippo Special';BOSS[1].en='Rhino Layer Ball';BOSS[2].en='Elephant Masterpiece';BOSS[3].en='Mammoth Fossil Ball';BOSS[4].en='Lava Boar Ball';
}
Object.assign(I18N.ko,{rushBtn:'⚡ 60초 챌린지',rushBtnS:'⚡ 60초',rushAccept:'⚡ 도전 수락',rushScore:'점',rushTitle:'60초 챌린지',shareBtn:'📤 친구에게 도전장 보내기',copyBtn:'🔗 링크 복사',saveImgBtn:'🖼 카드 저장',chalBanner:'🎯 친구가 {n}점을 기록했습니다. 넘을 수 있을까요?',chalWin:'🎉 친구 기록 {n}점을 {d}점 차로 넘겼습니다',chalLose:'친구 기록 {n}점까지 {d}점 남았습니다',shareText:'쇠똥구리 감정소 60초 챌린지 {n}점 ({r}). 이 기록, 넘을 수 있나요?',newBest:'🏆 최고 기록 갱신',bestScore:'내 최고 기록 {n}점',linkCopied:'복사했습니다. 붙여넣어 보내 주세요.',copyFail:'복사하지 못했습니다.',cardCta:'이 기록, 넘을 수 있나요?'});
Object.assign(I18N.en,{rushBtn:'⚡ 60-Second Challenge',rushBtnS:'⚡ 60s',rushAccept:'⚡ Accept Challenge',rushScore:'pts',rushTitle:'60-Second Challenge',shareBtn:'📤 Challenge a friend',copyBtn:'🔗 Copy link',saveImgBtn:'🖼 Save card',chalBanner:'🎯 A friend scored {n}. Can you beat it?',chalWin:'🎉 You beat their {n} by {d}',chalLose:'{d} short of their {n}',shareText:'Wax Ball Factory 60s challenge: {n} pts ({r}). Can you beat it?',newBest:'🏆 New personal best',bestScore:'Your best: {n}',linkCopied:'Copied. Paste it to send.',copyFail:'Could not copy.',cardCta:'Can you beat this?'});
Object.assign(QUIP.ko,{rushStart:['탭해서 부수세요. 60초 안에 많이 꺼낼수록 고득점입니다.']});
Object.assign(QUIP.en,{rushStart:['Tap to smash. The more you open in 60 seconds, the higher the score.']});

Object.assign(I18N.ko,{tag:'이 공 안에 뭐가 들었을까요? 60초 안에 깨고 오늘의 판정을 받으세요.',rushBtn:'⚡ 60초 안에 깨기',shareText2:"공을 깼더니 '{i}' 나왔습니다. 판정: {f} 당신 건 뭐가 나올까요?",quitLbl:'오늘의 퇴사 지수 {n}%',cardCta:'당신 공엔 뭐가 들었을까요?',best:'오늘의 물건'});
Object.assign(QUIP.ko,{rushStart:['탭하면 부숩니다. 안에 뭐가 들었을까요?']});

Object.assign(I18N.ko,{settingsBtn:'설정',daily:'오늘의 이슬',rushBtn:'60초 안에 깨기',rushBtnS:'60초',rushAccept:'도전 수락',shareBtn:'친구에게 도전장 보내기',copyBtn:'링크 복사',saveImgBtn:'카드 저장',chalBanner:'친구가 {n}점을 기록했습니다. 넘을 수 있을까요?',chalWin:'친구 기록 {n}점을 {d}점 차로 넘겼습니다',newBest:'최고 기록 갱신',st1:'탭해서 부수기',st2:'물건 발견',st3:'판정 공유',quitName:'오늘의 퇴사 지수',tag:'이 공 안에 뭐가 들었을까요?'});
Object.assign(I18N.en,{settingsBtn:'Settings',daily:'Daily bonus',rushBtn:'60-Second Challenge',rushBtnS:'60s',rushAccept:'Accept Challenge',shareBtn:'Challenge a friend',copyBtn:'Copy link',saveImgBtn:'Save card',chalBanner:'A friend scored {n}. Can you beat it?',chalWin:'You beat their {n} by {d}',newBest:'New personal best',st1:'Tap to smash',st2:'Find an item',st3:'Share verdict',quitName:'Quit-o-meter today',tag:'What is inside this wax ball?'});

boot();
Object.assign(I18N.ko,{title:'쇠똥구리 감정소',tag:'이 공 안에 뭐가 들었을까요?',start:'감정 시작',result:'감정 결과',next:'다음 공',ballWord:'공',workshop:'감정 도구',tab_rooms:'서식지',bossBtn:'초대형 공',bossPick:'누구의 공을 깰까요?',dailyTitle:'오늘의 이슬',dailyBody:'{n}일 연속 방문. {g} 🪙 받아 가세요.',daily:'오늘의 이슬',best:'오늘의 감정품',found:'공에서 나온 물건',clearedLbl:'깬 공',timeUp:'해가 졌습니다',adArt:'향기 나는 공 탈취제',adArt2:'쇠똥구리 열에 아홉이 거절한 제품',loadingTxt:'공 굴려 오는 중...',errTitle:'공이 언덕 아래로 굴러갔어요',keysExtra:'1~6 도구 선택 · 마우스 드래그로 공 회전 · 클릭으로 타격 · P 촬영 모드',rushBtn:'60초 감정 시작',shareText:'쇠똥구리 감정소 {n}점 ({r}). 이 기록 넘을 수 있나요?',shareText2:"쇠똥구리 공을 깼더니 '{i}' 나왔습니다. 감정 결과: {f} 당신 공에는 뭐가 들었을까요?",quitLbl:'향기 지수 {n}%',quitName:'향기 지수',cardCta:'당신 공에는 뭐가 들었을까요?',rushTitle:'60초 감정',st1:'깨기',st2:'발견',st3:'감정'});
Object.assign(I18N.en,{title:'Beetle Appraisal',tag:'What is inside this ball?',start:'Start appraisal',result:'Appraisal',next:'Next ball',daily:'Morning dew',dailyTitle:'Morning dew',rushBtn:'60s Appraisal',bossBtn:'Giant ball',timeUp:'Sunset!',best:'Find of the day',loadingTxt:'Rolling the ball in...',errTitle:'The ball rolled away',shareText:'Beetle Appraisal {n} pts ({r}). Can you beat it?',quitLbl:'Aroma index {n}%',quitName:'Aroma index',cardCta:'What is inside yours?'});
Object.assign(QUIP.ko,{start:['방금 굴려 온 따끈한 공입니다.','사흘 밤낮 굴려 온 공입니다. 살살 부탁합니다.','언덕 두 개를 넘어온 공입니다.'],first:['금이 갔습니다. 제 마음에도 금이 갔습니다.','그 부분은 제가 특별히 둥글게 만든 곳인데요.'],combo:['잘 깨시네요. 굴린 저는 눈물이 납니다.','리듬이 좋습니다. 파리들이 춤을 춥니다.'],fever:['피버! 냄새도 두 배입니다.'],broken:['도구가 부러졌습니다. 공이 이겼네요.'],clear:['마지막 조각입니다. 코를 막으세요.'],idle:['안 깨실 거면 다시 굴려 가겠습니다.','공이 마르고 있습니다.'],tut:['아래 🔨 망치도 써 보세요. 한 방이 다릅니다.','핀셋을 쓰면 손에 안 묻습니다.'],newf:['처음 보는 물건입니다. 제가 삼킨 건 아닙니다.','도감에 새 물건을 올렸습니다.'],dup:['또 나왔네요. 같은 코끼리 같습니다.','이미 감정한 물건입니다.'],rare:['레어입니다. 파리들이 술렁입니다.','값나가는 물건입니다. 표정 관리하세요.'],legend:['전설 등급입니다. 가문의 영광입니다.'],bossIntro:['이 공은 굴리는 데 한 달 걸렸습니다.','저보다 삼백 배 큽니다.'],timeup:['해가 졌습니다. 감정을 마칩니다.'],good:['훌륭한 감정이었습니다. 악수는 사양합니다.'],bad:['괜찮습니다. 공은 또 굴리면 됩니다.'],rushStart:['60초 안에 깨 보세요. 안에 뭔가 있습니다.']});
Object.assign(QUIP.en,{start:['Fresh ball, just rolled in.'],first:['That was my best side.'],combo:['Nice rhythm. The flies are dancing.'],fever:['FEVER! Twice the smell.'],broken:['The ball won that one.'],clear:['Last piece. Hold your nose.'],idle:['Shall I roll it back home?'],rushStart:['60 seconds. Something is in there.']});
{const f=ACH.find(a=>a.id==='balls10');if(f)f.ko='공 10개 깨기'}
{const names={clear1:'첫 공 완료',balls10:'공 10개 깨기',balls50:'공 50개 깨기',balls200:'공 200개 깨기',rounds10:'열 번의 감정',boss1:'초대형 공 격파',boss3:'같은 공 3회 격파',bossall:'초대형 공 전부 격파',room:'새 서식지',room3:'서식지 수집가',roomall:'서식지 전부 해금',day3:'3일 연속 방문',day7:'일주일 개근',order1:'첫 의뢰 완료',order10:'의뢰 10건 완료'};for(const a of ACH)if(names[a.id])a.ko=names[a.id]}
const bug=new THREE.Group();
{const shell=new THREE.MeshPhysicalMaterial({color:0x2c62a8,roughness:0.28,metalness:0.35,clearcoat:1,clearcoatRoughness:0.15}),dark=new THREE.MeshStandardMaterial({color:0x14243c,roughness:0.5}),white=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.4}),sp=new THREE.SphereGeometry(1,24,18),cy=new THREE.CapsuleGeometry(0.045,0.36,4,8);
const add=(geo,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,p=bug)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);m.castShadow=true;p.add(m);return m};
add(sp,shell,0,0.42,-0.1,0.42,0.34,0.5);add(new THREE.BoxGeometry(0.02,0.02,0.86),dark,0,0.765,-0.12,1,1,1);
const head=new THREE.Group();head.position.set(0,0.4,0.46);bug.add(head);bug.userData.head=head;
add(sp,shell,0,0,0,0.31,0.25,0.24,0,0,0,head);
for(let i=-1;i<2;i++)add(new THREE.ConeGeometry(0.05,0.2,6),dark,i*0.13,0.24,0.06,1,1,1,0.4,0,-i*0.35,head);
for(const s of [-1,1]){add(sp,white,s*0.13,0.05,0.2,0.105,0.115,0.07,0,0,0,head);add(sp,dark,s*0.12,0.035,0.265,0.045,0.055,0.025,0,0,0,head)}
add(new THREE.TorusGeometry(0.06,0.014,6,12,Math.PI),dark,0,-0.13,0.215,1,1,1,-0.2,0,0,head);
bug.userData.legs=[];for(const s of [-1,1])for(let k=0;k<3;k++)bug.userData.legs.push(add(cy,dark,s*0.42,0.2,0.24-k*0.3,1,1,1,0,0,s*0.75));
scene.add(bug)}
applyLang();
let bugHop=0,bugCombo=0;
bus.on('frame',dt=>{const r=ball.R*1.06,x=-r*0.86,z=r*0.8;if(combo.count>bugCombo)bugHop=1;bugCombo=combo.count;bugHop=Math.max(0,bugHop-dt*4.5);bug.position.set(x,Math.sin(bugHop*Math.PI)*0.3+Math.abs(Math.sin(T*5))*0.025,z);bug.rotation.set(0,0.42+Math.sin(T*1.3)*0.12,0);bug.userData.head.rotation.z=Math.sin(T*2.1)*0.14;for(let i=0;i<6;i++)bug.userData.legs[i].rotation.x=Math.sin(T*9+i*2.1)*0.28});
if(new URLSearchParams(location.search).get('debug')==='1')window.__wax={rushAdd,drawCard,shareUrl,shareText,startRush,rankOf,setItem,itemGroup,enterSlot,readSlot,setTitleView,titleView:()=>titleView,curSlot:()=>curSlot,curLv:()=>curLv,rollOrder,checkAch,ORD,tool:()=>curTool,photoOn:()=>photo.on,holdN:()=>holds.length,autoAssist,openMenu,claimDaily,brokenPopup,bossPopup,save,showRewardAd,ITEMS,toast,applyRoom,levelInfo,S,CONFIG,ball,state:()=>state,phase:()=>phase,combo,round,loose,startRound,debN:()=>debN,pointers,pressAt,releaseP,moveP,renderer,setState,selectTool,nextBall,info:()=>({tier:qTier,pr:prCur,fps:1000/fpsEMA,cpuMs:cpuEMA,cpuMax:cpuMax,resetCpu:()=>{cpuMax=0},left:ball.left,total:ball.total,debN,loose:loose.length,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,calls:renderer.info.render.calls,tris:renderer.info.render.triangles})};
