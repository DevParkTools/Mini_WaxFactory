'use strict';
const DEB_MAX=CONFIG.debris.cap.high;
const debGeo=new THREE.TetrahedronGeometry(1,0);
const debMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.35,metalness:0,flatShading:true});
const debMesh=new THREE.InstancedMesh(debGeo,debMat,DEB_MAX);
debMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
debMesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(DEB_MAX*3),3);
debMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
debMesh.frustumCulled=false; debMesh.count=0; debMesh.castShadow=true;
scene.add(debMesh);
const dpx=new Float32Array(DEB_MAX),dpy=new Float32Array(DEB_MAX),dpz=new Float32Array(DEB_MAX);
const dvx=new Float32Array(DEB_MAX),dvy=new Float32Array(DEB_MAX),dvz=new Float32Array(DEB_MAX);
const drx=new Float32Array(DEB_MAX),dry=new Float32Array(DEB_MAX),drz=new Float32Array(DEB_MAX);
const dwx=new Float32Array(DEB_MAX),dwy=new Float32Array(DEB_MAX),dwz=new Float32Array(DEB_MAX);
const dsc=new Float32Array(DEB_MAX),dlf=new Float32Array(DEB_MAX),dcr=new Float32Array(DEB_MAX),dcg=new Float32Array(DEB_MAX),dcb=new Float32Array(DEB_MAX);
const DA=[dpx,dpy,dpz,dvx,dvy,dvz,drx,dry,drz,dwx,dwy,dwz,dsc,dlf,dcr,dcg,dcb];
let debN=0,debCap=CONFIG.debris.cap.medium,partMul=1;
const dummy=new THREE.Object3D();

function spawnDebris(x,y,z,nx,ny,nz,spd,size,col,n){
n=Math.round(n*partMul);
for(let i=0;i<n;i++){
if(debN>=debCap)return;
const k=debN++;
dpx[k]=x+rnd(-0.04,0.04);dpy[k]=y+rnd(-0.02,0.04);dpz[k]=z+rnd(-0.04,0.04);
const s=spd*rnd(0.5,1.3);
dvx[k]=nx*s+rnd(-1,1)*spd*0.6;dvy[k]=ny*s+rnd(0.4,1.4)*spd*0.8;dvz[k]=nz*s+rnd(-1,1)*spd*0.6;
drx[k]=rnd(0,TAU);dry[k]=rnd(0,TAU);drz[k]=rnd(0,TAU);
dwx[k]=rnd(-12,12);dwy[k]=rnd(-12,12);dwz[k]=rnd(-12,12);
dsc[k]=size*CONFIG.debris.size*rnd(0.6,1.5)*(size>0.5?1:1);
dlf[k]=rnd(CONFIG.debris.life[0],CONFIG.debris.life[1]);
const v=rnd(0.88,1.1);
dcr[k]=clamp(col.r*v,0,1);dcg[k]=clamp(col.g*v,0,1);dcb[k]=clamp(col.b*v,0,1);
}
}
function stepDebris(dt){
const g=CONFIG.gravity,fy=CONFIG.floorY,rest=0.35;
for(let i=0;i<debN;){
dlf[i]-=dt;
if(dlf[i]<=0){
const last=debN-1;
for(let a=0;a<DA.length;a++)DA[a][i]=DA[a][last];
debN--;continue;
}
dvy[i]-=g*dt;
dpx[i]+=dvx[i]*dt;dpy[i]+=dvy[i]*dt;dpz[i]+=dvz[i]*dt;
const fl=fy+dsc[i]*0.4;
if(dpy[i]<fl){
dpy[i]=fl;
if(dvy[i]<0){dvy[i]=-dvy[i]*rest;if(dvy[i]<0.5)dvy[i]=0}
dvx[i]*=0.72;dvz[i]*=0.72;dwx[i]*=0.7;dwy[i]*=0.7;dwz[i]*=0.7;
}
const rr=dpx[i]*dpx[i]+dpz[i]*dpz[i];
if(rr>CONFIG.tableRadius*CONFIG.tableRadius){dvx[i]*=-0.4;dvz[i]*=-0.4;dpx[i]*=0.99;dpz[i]*=0.99}
drx[i]+=dwx[i]*dt;dry[i]+=dwy[i]*dt;drz[i]+=dwz[i]*dt;
i++;
}
}
let debDirty=false;
function syncDebris(){
const ca=debMesh.instanceColor.array;
for(let i=0;i<debN;i++){
const s=dsc[i]*Math.min(1,dlf[i]/0.35);
dummy.position.set(dpx[i],dpy[i],dpz[i]);
dummy.rotation.set(drx[i],dry[i],drz[i]);
dummy.scale.setScalar(s);
dummy.updateMatrix();
debMesh.setMatrixAt(i,dummy.matrix);
ca[i*3]=dcr[i];ca[i*3+1]=dcg[i];ca[i*3+2]=dcb[i];
}
if(debN>0||debDirty){
debMesh.count=debN;
debMesh.instanceMatrix.needsUpdate=true;
debMesh.instanceColor.needsUpdate=true;
}
debDirty=debN>0;
}

const tmpV=new THREE.Vector3(),tmpV2=new THREE.Vector3(),tmpQ=new THREE.Quaternion(),tmpAxis=new THREE.Vector3();
const layerCol=new THREE.Color();

function removeLoose(i){
const c=loose[i];
releaseMesh(c.mesh);
loose[i]=loose[loose.length-1];loose.pop();
}
function shatter(i){
const c=loose[i];
const m=c.mesh;
layerCol.copy(matSets[c.col][0].color);
const n=c.dn*(0.7+c.rad*0.6);
spawnDebris(m.position.x,m.position.y,m.position.z,0,0.6,0,2.4+c.rad,c.dsz*c.rad*2.2,layerCol,n);
bus.emit('shatter',c);
removeLoose(i);
}
function stepPieces(dt){
const g=CONFIG.gravity,fy=CONFIG.floorY,P=CONFIG.pieces;
for(let i=loose.length-1;i>=0;i--){
const c=loose[i],m=c.mesh;
c.vy-=g*dt;
m.position.x+=c.vx*dt;m.position.y+=c.vy*dt;m.position.z+=c.vz*dt;
tmpAxis.set(c.wx,c.wy,c.wz);
const w=tmpAxis.length();
if(w>1e-4){tmpAxis.multiplyScalar(1/w);tmpQ.setFromAxisAngle(tmpAxis,w*dt);m.quaternion.premultiply(tmpQ)}
c.age+=dt;
const rr=m.position.x*m.position.x+m.position.z*m.position.z;
if(rr>CONFIG.tableRadius*CONFIG.tableRadius){c.vx*=-0.5;c.vz*=-0.5;m.position.x*=0.985;m.position.z*=0.985}
const fl=fy+c.rad*0.55;
if(m.position.y<fl){
m.position.y=fl;
if(c.vy<-2&&!c.clean){shatter(i);continue}
if(c.vy<0){c.vy=-c.vy*CONFIG.restitution;if(c.vy<0.6)c.vy=0}
c.vx*=0.7;c.vz*=0.7;c.wx*=0.6;c.wy*=0.6;c.wz*=0.6;
}
if(c.vy===0&&Math.abs(c.vx)+Math.abs(c.vz)<0.4){
c.rest+=dt;
if(c.rest>P.rest){
c.fade+=dt/P.fade;
m.scale.setScalar(ball.R*Math.max(0.001,1-c.fade));
if(c.fade>=1){removeLoose(i);continue}
}
}
if(c.age>P.ttl||m.position.y<-6){if(c.clean)removeLoose(i);else shatter(i)}
}
}
