'use strict';
const ROOMS=[
{ko:'대낮의 초원',en:'Noon Meadow',cost:0,lv:1,bg:0xffc95e,floor:0xd9a441,disk:0x9fbf4a,wall:0xffd98a,hemiS:0xfff6dc,hemiG:0x9a7a3a,key:0xfff0cf,ki:2.7,rim:0xffe28a,fill:0xffd9a0,crate:[0x7fae3f,0x5f9438,0xa3c653],lamp:0xffffff},
{ko:'은하수 사막',en:'Milky Way Desert',cost:600,lv:3,bg:0x1b2a55,floor:0x3d4f86,disk:0x6a7fc0,wall:0x24366a,hemiS:0xc4d4ff,hemiG:0x1a2444,key:0xd8e2ff,ki:2.1,rim:0xffe9a0,fill:0x7f9cff,crate:[0x2f6a5a,0x27564e,0x3f8068],lamp:0xfff3b0},
{ko:'코끼리 물가',en:'Elephant Pond',cost:1800,lv:6,bg:0x7fd0e0,floor:0x4f9d86,disk:0x8fd8a8,wall:0x9fe0e8,hemiS:0xf4ffff,hemiG:0x3a6a5a,key:0xfffbe0,ki:2.6,rim:0xffffff,fill:0xb8ffe8,crate:[0x8f98a6,0x6f7886,0xa8b0bc],lamp:0xffffff},
{ko:'눈 온 목장',en:'Snowy Ranch',cost:3200,lv:9,bg:0xcfe6f2,floor:0xe8f3fa,disk:0xb8d8ea,wall:0xdcedf6,hemiS:0xffffff,hemiG:0x8aa8bc,key:0xf4fbff,ki:2.3,rim:0xbfe4ff,fill:0xd8ecff,crate:[0x5a8a70,0x477560,0x74a288],lamp:0xffffff},
{ko:'노을 진 사바나',en:'Savanna Sunset',cost:6000,lv:12,bg:0xff8a4a,floor:0xb8562a,disk:0xffb45a,wall:0xffa05a,hemiS:0xffe0b8,hemiG:0x6a2a20,key:0xffc078,ki:2.8,rim:0xff6a5a,fill:0xffd36a,crate:[0x7a4a1a,0x5f3814,0x96602a],lamp:0xfff0c0}
];
const BOSS=[
{ko:'대왕 몽실공',en:'Grand Squishball',L:3,N:20,R:2,hpMul:1,color:0xa8683c,type:'soft',minRar:1,lv:3,leg:0},
{ko:'겹겹이 양파공',en:'Onion Layer Ball',L:4,N:22,R:2.15,hpMul:1.1,color:0x7d5a2c,type:'hard',minRar:2,lv:5,leg:0},
{ko:'쇠똥구리 심술공',en:'Grumpy Boss Ball',L:4,N:26,R:2.3,hpMul:1.2,color:0xb98a3a,type:'gloss',minRar:2,lv:8,leg:0.5},
{ko:'호박 화석공',en:'Amber Fossil Ball',L:4,N:30,R:2.45,hpMul:1.35,color:0xe8a43a,type:'gloss',minRar:2,lv:11,leg:0.35},
{ko:'용광로 대표공',en:'Furnace Chief Ball',L:4,N:34,R:2.6,hpMul:1.55,color:0x7a3418,type:'hard',minRar:3,lv:15,leg:1}
];
const ACH=[
{id:'hit',ko:'첫 손맛',en:'First Smash',g:30},{id:'piece',ko:'첫 조각 분리',en:'First Piece',g:30},{id:'dex1',ko:'첫 발견',en:'First Find',g:50},{id:'clear1',ko:'첫 공 클리어',en:'First Ball Cleared',g:100},
{id:'combo20',ko:'콤보 장인',en:'Combo Pro',g:80},{id:'fever',ko:'피버 입문',en:'Fever Rookie',g:60},{id:'broke',ko:'부러진 도구',en:'Snapped Tool',g:40},{id:'ad',ko:'광고 시청러',en:'Ad Enjoyer',g:50},
{id:'rare',ko:'레어 헌터',en:'Rare Hunter',g:100},{id:'epic',ko:'에픽 헌터',en:'Epic Hunter',g:200},{id:'legend',ko:'전설 발견',en:'Legend Found',g:500},
{id:'dex10',ko:'도감 10종',en:'10 Collected',g:150},{id:'dex25',ko:'도감 25종',en:'25 Collected',g:300},{id:'dex40',ko:'도감 완성',en:'Collection Done',g:1000},
{id:'balls10',ko:'공 10공',en:'10 Balls',g:150},{id:'boss1',ko:'초대형 공 사냥꾼',en:'Boss Hunter',g:250},{id:'room',ko:'새 방 해금',en:'New Room',g:100},{id:'lv5',ko:'Lv5 달성',en:'Reach Lv5',g:150},
{id:'dex60',ko:'도감 60종',en:'60 Collected',g:500},{id:'dex80',ko:'도감 완성',en:'Collection Complete',g:2000},
{id:'balls50',ko:'공 50공',en:'50 Balls',g:300},{id:'balls200',ko:'공 200공',en:'200 Balls',g:800},{id:'rounds10',ko:'열 번의 감정',en:'Ten Shifts',g:200},
{id:'lv10',ko:'Lv10 달성',en:'Reach Lv10',g:300},{id:'lv20',ko:'Lv20 달성',en:'Reach Lv20',g:800},{id:'combo40',ko:'콤보 달인',en:'Combo Master',g:200},
{id:'boss3',ko:'같은 보스 3회 격파',en:'Repeat Slayer',g:300},{id:'bossall',ko:'보스 전원 격파',en:'All Bosses Down',g:1000},
{id:'room3',ko:'서식지 수집가',en:'Room Collector',g:200},{id:'roomall',ko:'서식지 전부 해금',en:'All Rooms',g:600},{id:'toolmax',ko:'도구 최대 강화',en:'Maxed Tool',g:500},
{id:'day3',ko:'3일 연속 방문',en:'3-Day Streak',g:150},{id:'day7',ko:'일주일 개근',en:'7-Day Streak',g:400},
{id:'order1',ko:'첫 의뢰서 완료',en:'First Order',g:100},{id:'order10',ko:'의뢰서 10건 완료',en:'10 Orders',g:400}
];
function applyRarColors(){
const r=document.documentElement.style;
for(let i=0;i<4;i++)r.setProperty('--r'+i,S.colorblind?RAR[i].cb:RAR[i].c);
document.body.classList.toggle('cb',S.colorblind);
}
const rarName=r=>RARN[S.lang][r];
const itemName=id=>ITEMS[id][S.lang];
const dexCount=()=>Object.keys(save.dex).length;

const SHP={B:new THREE.BoxGeometry(1,1,1),S:new THREE.SphereGeometry(0.5,16,12),C:new THREE.CylinderGeometry(0.5,0.5,1,16),K:new THREE.ConeGeometry(0.5,1,16),T:new THREE.TorusGeometry(0.5,0.14,8,20)};
const itemMats=new Map();
function itemMat(col,mt){
const k=col*10+(mt*10|0);
let m=itemMats.get(k);
if(!m){m=new THREE.MeshStandardMaterial({color:col,roughness:0.5-0.25*mt,metalness:mt*0.8,emissive:col,emissiveIntensity:0.08});itemMats.set(k,m)}
return m;
}
function getItemGroup(id){
const d=ITEMS[id];
if(d.g)return d.g;
const g=new THREE.Group();
for(let i=0;i<d.parts.length;i++){
const p=d.parts[i];
const m=new THREE.Mesh(SHP[p[0]],itemMat(p[1],d.mt));
m.position.set(p[2],p[3],p[4]);m.scale.set(p[5],p[6],p[7]);m.rotation.set(p[8]||0,p[9]||0,p[10]||0);m.castShadow=true;
g.add(m);
}
g.updateMatrixWorld(true);
const box=new THREE.Box3().setFromObject(g);
const c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3());
const wrap=new THREE.Group();
g.position.copy(c).multiplyScalar(-1);
wrap.add(g);
wrap.scale.setScalar(1/(Math.max(sz.x,sz.y,sz.z)*0.5));
d.g=wrap;
return wrap;
}
function setItem(id){
if(id===undefined||id<0)id=12;
while(itemGroup.children.length)itemGroup.remove(itemGroup.children[0]);
coreMesh.visible=false;
itemGroup.add(getItemGroup(id));
}
function rollItem(cfg,idx){
if(round.tut&&idx===0)return 12;
const luck=round.mode==='rush'?1.6+idx*0.15:idx*0.12;
const w=[RAR[0].w,RAR[1].w*(1+luck),RAR[2].w*(1+luck*1.5),RAR[3].w*(1+luck*2)];
let x=Math.random()*(w[0]+w[1]+w[2]+w[3]),r=0;
for(;r<3;r++){if(x<w[r])break;x-=w[r]}
if(cfg.boss!==undefined){r=Math.max(r,BOSS[cfg.boss].minRar);if(Math.random()<BOSS[cfg.boss].leg)r=3}
else if(round.tut&&idx===1)r=Math.max(r,1);
if(round.mode==='rush'){if(idx===0)r=Math.max(r,1);if(idx===2)r=Math.max(r,2)}
const pool=BYR[r];
let unseen=0;
for(let i=0;i<pool.length;i++)if(!save.dex[pool[i]])unseen++;
if(unseen>0&&Math.random()<0.65){
let n=(Math.random()*unseen)|0;
for(let i=0;i<pool.length;i++)if(!save.dex[pool[i]]){if(n===0)return pool[i];n--}
}
return pool[(Math.random()*pool.length)|0];
}
