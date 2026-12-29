'use strict';
const raycaster=new THREE.Raycaster();
const ndc=new THREE.Vector2();
const hits=[];
let rectL=0,rectT=0;
function pick(cx,cy){
ndc.set(((cx-rectL)/camW)*2-1,-((cy-rectT)/camH)*2+1);
raycaster.setFromCamera(ndc,camera);
hits.length=0;
raycaster.intersectObjects(ball.attached,false,hits);
return hits.length?hits[0]:null;
}

function levelOf(ch){return ch.hp<=0?3:ch.hp<=ch.max/3+0.001?2:ch.hp<=ch.max*2/3+0.001?1:0}
function grantGold(ch,tool){
const C=CONFIG.combo,G=CONFIG.gold;
const mult=(1+Math.min(combo.count,C.maxStack)*C.goldPerStack)*(combo.fever>0?C.feverGold:1);
const v=Math.max(1,Math.round((G.base+ch.layer*G.layer)*mult*(ch.clean?1.5:1)));
round.gold+=v;round.ballGold+=v;save.gold+=v;
bus.emit('gold',v);
return v;
}
function comboAdd(g){
const C=CONFIG.combo;
combo.count++;combo.t=T;
if(combo.count>combo.max)combo.max=combo.count;
if(combo.fever<=0){
combo.val=Math.min(100,combo.val+g);
if(combo.val>=100){combo.fever=C.fever;bus.emit('fever');say('fever')}
}
if(combo.count===10||combo.count===25)say('combo');
}
function comboUpdate(dt){
const C=CONFIG.combo;
if(combo.fever>0){combo.fever-=dt;combo.val=Math.max(0,100*combo.fever/C.fever);if(combo.fever<=0){combo.val=0;combo.count=0}}
else if(T-combo.t>C.window){combo.val=Math.max(0,combo.val-C.decay*dt);combo.count=0}
comboBar.classList.toggle('fever',combo.fever>0);
}

let trauma=0;
const hitCol=new THREE.Color();
function applyDamage(ch,dmg,tool,tk,point,clean,primary){
if(!ch.att)return;
const prev=ch.level;
if(clean)ch.hp=0;else ch.hp-=dmg;
ch.kick=1;if(kicks.indexOf(ch)<0)kicks.push(ch);
const lv=levelOf(ch);
if(lv>=3){detach(ch,point,tool,tk,clean);return}
if(lv!==prev){ch.level=lv;ch.mesh.material=matSets[ch.layer][lv];bus.emit('crack',ch,lv,tool)}
}
function detach(ch,point,tool,tk,clean){
ch.att=false;
const ai=ball.attached.indexOf(ch.mesh);if(ai>=0)ball.attached.splice(ai,1);
ball.left--;
ch.cell.top=ch.layer+1;
const m=ch.mesh;
const ki=kicks.indexOf(ch);if(ki>=0)kicks.splice(ki,1);
m.scale.set(1,1,1);
ball.group.updateMatrixWorld(true);
scene.attach(m);
ch.rad=m.geometry.boundingSphere.radius*ball.R;
tmpV.copy(m.position);tmpV.y-=ball.R;
const len=tmpV.length()||1;tmpV.multiplyScalar(1/len);
const pw=tool.power*(clean?0.6:1);
ch.vx=tmpV.x*pw+rnd(-0.6,0.6);ch.vy=tmpV.y*pw+rnd(1.2,2.6);ch.vz=tmpV.z*pw+rnd(-0.6,0.6);
ch.wx=rnd(-7,7);ch.wy=rnd(-7,7);ch.wz=rnd(-7,7);
ch.clean=clean;ch.rest=0;ch.fade=0;ch.age=0;
ch.dn=tool.deb[0]*1.3;ch.dsz=tool.deb[1];
loose.push(ch);
const v=grantGold(ch,tool);
floatText('+'+v,m.position.x,m.position.y+0.3,m.position.z,'#ffe14c');
bus.emit('detach',ch,tool,clean);
if(ball.left===0)onBallCleared();
}

function strikeAt(hit,tool,tk,mulDmg){
const ch=hit.object.userData.ch;
if(!ch||!ch.att)return;
const lvMul=1+CONFIG.upgrade.dmgPerLv*(toolLv[tk]-1);
let dmg=tool.dmg*lvMul*mulDmg*(combo.fever>0?CONFIG.combo.feverDmg:1);
let clean=false;
if(tool.peel&&ch.level>=1){dmg=99;clean=true}
const p=hit.point;
tmpV2.copy(p);tmpV2.y-=ball.R;
const l=tmpV2.length()||1;tmpV2.multiplyScalar(1/l);
const nx=tmpV2.x,ny=tmpV2.y,nz=tmpV2.z,px=p.x,py=p.y,pz=p.z;
layerCol.copy(matSets[ch.layer][ch.level].color);
const cell=ch.cell;
applyDamage(ch,dmg,tool,tk,p,clean,true);
if(tool.splash>0){
for(let i=0;i<cell.nb.length;i++){
const nc=ball.cells[cell.nb[i]];
if(!nc||nc.top>=nc.chunks.length)continue;
const nch=nc.chunks[nc.top];
if(nch&&nch.att&&nch.layer===nc.top)applyDamage(nch,dmg*tool.splash,tool,tk,p,false,false);
}
}
spawnDebris(px,py,pz,nx,ny,nz,tool.spd,tool.deb[1],layerCol,tool.deb[0]);
trauma=Math.min(1,trauma+tool.shake*0.5);
if(tool.shake>0.5)Look.kick(tool.shake*0.8);
ball.squash=Math.min(1,ball.squash+tool.shake*0.6+0.1);
comboAdd(tool.gain);
if(tk!=='hand'&&tool.dur){
if(round.mode!=='rush')dur[tk]-=1;
if(dur[tk]<=0&&!debugGod){dur[tk]=0;broken[tk]=true;say('broken');bus.emit('toolBroken',tk);if(curTool===tk)curTool='hand'}
}
toolHud();
bus.emit('hit',tool,tk,ch,px,py,pz);
}
let debugGod=false;

const pointers=new Map();
