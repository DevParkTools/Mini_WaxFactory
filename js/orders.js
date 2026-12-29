'use strict';
const ORD=[
{id:'combo',v:[15,25,40],ko:'콤보 {n} 달성',en:'Reach a {n} combo'},
{id:'rare',v:[1,1,2],ko:'레어 이상 {n}개 발견',en:'Find {n} Rare+ item(s)'},
{id:'new',v:[1,2,2],ko:'새 물건 {n}개 도감 등록',en:'Register {n} new item(s)'},
{id:'clear',v:[3,4,4],ko:'공 {n}개 완료',en:'Clear {n} balls'},
{id:'gold',v:[250,400,650],ko:'이번 판 골드 {n} 획득',en:'Earn {n} gold this run'},
{id:'tool',v:[10,16,24],ko:'{tool}(으)로 조각 {n}개 분리',en:'Detach {n} pieces with {tool}'}
];
function ordText(o){for(let i=0;i<ORD.length;i++)if(ORD[i].id===o.id)return ORD[i][S.lang].replace('{n}',o.tgt).replace('{tool}',o.tool?tname(o.tool):'');return''}
function orderLine(){const o=round.order;if(!o)return'';return'📋 '+ordText(o)+' ('+Math.min(o.prog,o.tgt)+'/'+o.tgt+')'+(o.done?' ✔':'')}
function rollOrder(){
if(round.mode!=='normal'||round.tut){round.order=null;return}
const lvI=Math.min(2,Math.floor(curLv/5));
let pool=ORD.slice();
if(dexCount()>=CONFIG.dexMax)pool=pool.filter(o=>o.id!=='new');
const d=pool[(Math.random()*pool.length)|0];
let tool='';
if(d.id==='tool'){const c=[];for(let i=1;i<TO.length;i++)if(!toolLocked(TO[i]))c.push(TO[i]);tool=c[(Math.random()*c.length)|0]}
round.order={id:d.id,tgt:Math.min(d.v[lvI],d.id==='clear'?round.total:99999),tool,prog:0,done:false,reward:60+lvI*50};
toast('📋 '+t('ordTitle')+': '+ordText(round.order),'ok');
}
function orderCheck(){
const o=round.order;
if(!o||o.done||o.prog<o.tgt)return;
o.done=true;
save.gold+=o.reward;round.gold+=o.reward;save.stats.orders++;
addXp(25);hudUpdate();sfxLevel();
toast('📋 '+t('ordDone')+' +'+o.reward+' 🪙','ach');
checkAch();persist();
}
function orderHit(){
const o=round.order;
if(!o||o.done)return;
if(o.id==='combo'){if(combo.count>o.prog){o.prog=combo.count;orderCheck()}}
else if(o.id==='gold'){o.prog=round.gold;orderCheck()}
}
function orderReveal(r,isNew){
const o=round.order;
if(!o||o.done)return;
if(o.id==='rare'){if(r>=1)o.prog++}
else if(o.id==='new'){if(isNew)o.prog++}
else if(o.id==='clear')o.prog=round.cleared;
else if(o.id==='gold')o.prog=round.gold;
orderCheck();
}
function checkAch(){
const n=dexCount(),st=save.stats;
if(n>=10)unlock('dex10');if(n>=25)unlock('dex25');if(n>=40)unlock('dex40');if(n>=60)unlock('dex60');if(n>=CONFIG.dexMax)unlock('dex80');
if(st.balls>=10)unlock('balls10');if(st.balls>=50)unlock('balls50');if(st.balls>=200)unlock('balls200');
if(st.rounds>=10)unlock('rounds10');
if(curLv>=5)unlock('lv5');if(curLv>=10)unlock('lv10');if(curLv>=20)unlock('lv20');
let bk=0,mx=0;
for(let i=0;i<st.bosses.length;i++){if(st.bosses[i]>0)bk++;if(st.bosses[i]>mx)mx=st.bosses[i]}
if(bk>=st.bosses.length)unlock('bossall');if(mx>=3)unlock('boss3');
let ro=0;
for(let i=0;i<save.rooms.own.length;i++)ro+=save.rooms.own[i];
if(ro>=3)unlock('room3');if(ro>=CONFIG.roomMax)unlock('roomall');
for(const k in save.tools)if(save.tools[k]>=CONFIG.upgrade.maxLv)unlock('toolmax');
if(save.daily.streak>=3)unlock('day3');if(save.daily.streak>=7)unlock('day7');
if(st.orders>=1)unlock('order1');if(st.orders>=10)unlock('order10');
}
const crateMesh=new THREE.InstancedMesh(new THREE.ConeGeometry(0.62,1.5,7),new THREE.MeshStandardMaterial({roughness:0.95,flatShading:true}),18);
const lampMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(0.4,10,8),new THREE.MeshBasicMaterial(),7);
{
const rg=mulberry32(321),m4=new THREE.Matrix4(),pos=new THREE.Vector3(),qt=new THREE.Quaternion(),sc=new THREE.Vector3();
for(let i=0;i<18;i++){
const w=rnd(1.2,2.4),h=rnd(1.2,3.2);
pos.set(-13+i*1.5+rg()*0.6,h/2,-8+rg()*1.2);sc.set(w,h,rg()*0.8+1.2);
qt.setFromAxisAngle(tmpAxis.set(0,1,0),(rg()-0.5)*0.4);
m4.compose(pos,qt,sc);crateMesh.setMatrixAt(i,m4);
}
for(let i=0;i<7;i++){pos.set(-9+i*3,6.6,-6);sc.set(1,1,1);qt.identity();m4.compose(pos,qt,sc);lampMesh.setMatrixAt(i,m4)}
crateMesh.frustumCulled=false;lampMesh.frustumCulled=false;
crateMesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(18*3),3);
lampMesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(7*3),3);
scene.add(crateMesh);scene.add(lampMesh);
}
function applyRoom(i){
const r=ROOMS[i];
scene.background.setHex(r.bg);scene.fog.color.setHex(r.bg);
roomMats.floor.color.setHex(r.floor);roomMats.disk.color.setHex(r.disk);roomMats.wall.color.setHex(r.wall);
hemi.color.setHex(r.hemiS);hemi.groundColor.setHex(r.hemiG);
keyLight.color.setHex(r.key);keyLight.intensity=r.ki;rimLight.color.setHex(r.rim);fillLight.color.setHex(r.fill);
for(let j=0;j<18;j++){tmpCol.setHex(r.crate[j%3]);tmpCol.offsetHSL(0,0,((j*37)%10-5)*0.01).multiplyScalar(0.62);crateMesh.setColorAt(j,tmpCol)}
for(let j=0;j<7;j++){tmpCol.setHex(r.lamp);lampMesh.setColorAt(j,tmpCol)}
crateMesh.instanceColor.needsUpdate=true;lampMesh.instanceColor.needsUpdate=true;
save.rooms.cur=i;persist();
}
