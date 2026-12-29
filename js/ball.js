'use strict';
function makeWaxTex(level){
const c=document.createElement('canvas');c.width=c.height=256;
const g=c.getContext('2d');
g.fillStyle='#fff';g.fillRect(0,0,256,256);
const rng=mulberry32(77);
for(let i=0;i<700;i++){const v=225+((rng()*26)|0);g.fillStyle='rgba('+(v-14)+','+(v-20)+','+(v-30)+','+(0.04+rng()*0.06).toFixed(3)+')';g.beginPath();g.arc(rng()*256,rng()*256,rng()*16+2,0,TAU);g.fill()}
if(level>0){
const cr=mulberry32(900+level);
const branch=(x,y,a,len,w,d)=>{
g.lineWidth=w;g.beginPath();g.moveTo(x,y);
let cx=x,cy=y;const seg=Math.max(2,(len/10)|0);
for(let i=0;i<seg;i++){a+=(cr()-0.5)*0.9;cx+=Math.cos(a)*len/seg;cy+=Math.sin(a)*len/seg;g.lineTo(cx,cy);
if(d>0&&cr()<0.28)branch(cx,cy,a+(cr()<0.5?1:-1)*(0.5+cr()*0.7),len*0.5,w*0.7,d-1)}
g.stroke()};
const n=level===1?5:11;
for(let pass=0;pass<2;pass++){
g.strokeStyle=pass===0?'rgba(255,255,255,0.7)':'rgba(70,32,24,0.92)';
const cr2=mulberry32(900+level);
for(let i=0;i<n;i++){const a=(i/n)*TAU+cr2()*0.6;const ox=pass===0?1.6:0;branch(128+ox,128+ox,a,rnd(50,96),level===1?2.2:3,level)}
}
}
const tex=new THREE.CanvasTexture(c);
tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
tex.colorSpace=THREE.SRGBColorSpace;
tex.anisotropy=4;
return tex;
}
const waxTex=[makeWaxTex(0),makeWaxTex(1),makeWaxTex(2)];
const MAXL=4;
const matSets=[];
for(let l=0;l<MAXL;l++){
const row=[];
for(let k=0;k<3;k++){
row.push(new THREE.MeshPhysicalMaterial({color:0xffffff,map:waxTex[k],roughness:0.92,metalness:0,clearcoat:0,clearcoatRoughness:1,transparent:true,opacity:1,emissive:0x000000,emissiveIntensity:0.5,envMapIntensity:1.15,side:THREE.FrontSide}));
}
matSets.push(row);
}
const tmpCol=new THREE.Color();
function paintBall(hex){
for(let l=0;l<MAXL;l++){
tmpCol.set(hex).offsetHSL(0,0.04*l,-0.05*l);
for(let k=0;k<3;k++){matSets[l][k].color.copy(tmpCol);matSets[l][k].emissive.copy(tmpCol).multiplyScalar(0.28)}
}
}

function buildIco(sub){
const tt=(1+Math.sqrt(5))/2;
let v=[[-1,tt,0],[1,tt,0],[-1,-tt,0],[1,-tt,0],[0,-1,tt],[0,1,tt],[0,-1,-tt],[0,1,-tt],[tt,0,-1],[tt,0,1],[-tt,0,-1],[-tt,0,1]];
const V=[];
for(let i=0;i<v.length;i++){const l=Math.hypot(v[i][0],v[i][1],v[i][2]);V.push(v[i][0]/l,v[i][1]/l,v[i][2]/l)}
let F=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
for(let s=0;s<sub;s++){
const cache=new Map();
const mid=(a,b)=>{const k=a<b?a*65536+b:b*65536+a;let m=cache.get(k);if(m!==undefined)return m;const x=V[a*3]+V[b*3],y=V[a*3+1]+V[b*3+1],z=V[a*3+2]+V[b*3+2];const l=Math.hypot(x,y,z);m=V.length/3;V.push(x/l,y/l,z/l);cache.set(k,m);return m};
const NF=[];
for(let i=0;i<F.length;i+=3){const a=F[i],b=F[i+1],c=F[i+2];const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);NF.push(a,ab,ca,b,bc,ab,c,ca,bc,ab,bc,ca)}
F=NF;
}
return{V:new Float32Array(V),F:new Int32Array(F)};
}

const geoCache=new Map();
function getCache(L,N,sub,seed){
const key=L+'_'+N+'_'+sub+'_'+seed;
let c=geoCache.get(key);
if(c){geoCache.delete(key);geoCache.set(key,c);return c}
c=buildCache(L,N,sub,seed);
c.key=key;
geoCache.set(key,c);
if(geoCache.size>5){
for(const [k,old] of geoCache){
if(old===ball.cache)continue;
for(let l=0;l<old.geoms.length;l++)for(let i=0;i<old.geoms[l].length;i++)if(old.geoms[l][i])old.geoms[l][i].dispose();
geoCache.delete(k);break;
}
}
return c;
}

function buildCache(L,N,sub,seed){
const ico=buildIco(sub);
const V=ico.V,F=ico.F,nf=F.length/3;
const rng=mulberry32(seed*7919+13);
const seeds=[],warps=[],phase=[];
const gold=Math.PI*(3-Math.sqrt(5));
for(let i=0;i<N;i++){
const y=1-(i+0.5)/N*2,r=Math.sqrt(1-y*y),th=gold*i+rng()*0.5;
seeds.push(Math.cos(th)*r,y,Math.sin(th)*r);
warps.push((rng()-0.5)*14,(rng()-0.5)*14,(rng()-0.5)*14);
phase.push(rng()*TAU);
}
const fcell=new Int32Array(nf);
const fcen=new Float32Array(nf*3);
for(let f=0;f<nf;f++){
const a=F[f*3]*3,b=F[f*3+1]*3,c=F[f*3+2]*3;
let x=V[a]+V[b]+V[c],y=V[a+1]+V[b+1]+V[c+1],z=V[a+2]+V[b+2]+V[c+2];
const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;
fcen[f*3]=x;fcen[f*3+1]=y;fcen[f*3+2]=z;
let best=-9,bi=0;
for(let i=0;i<N;i++){
const sc=x*seeds[i*3]+y*seeds[i*3+1]+z*seeds[i*3+2]+0.07*Math.sin((x*warps[i*3]+y*warps[i*3+1]+z*warps[i*3+2])+phase[i]);
if(sc>best){best=sc;bi=i}
}
fcell[f]=bi;
}
const nbFace=new Int32Array(nf*3).fill(-1);
const emap=new Map();
for(let f=0;f<nf;f++){
for(let e=0;e<3;e++){
const a=F[f*3+e],b=F[f*3+(e+1)%3];
const k=a<b?a*65536+b:b*65536+a;
const o=emap.get(k);
if(o===undefined)emap.set(k,f*3+e);
else{nbFace[f*3+e]=(o/3)|0;nbFace[o]=f}
}
}
const facesOf=[];
for(let i=0;i<N;i++)facesOf.push([]);
const nbSet=[];
for(let i=0;i<N;i++)nbSet.push(new Set());
for(let f=0;f<nf;f++){
facesOf[fcell[f]].push(f);
for(let e=0;e<3;e++){const o=nbFace[f*3+e];if(o>=0&&fcell[o]!==fcell[f])nbSet[fcell[f]].add(fcell[o])}
}
const thick=(1-CONFIG.ball.core)/L;
const dirs=[],geoms=[],centers=[],rads=[],nb=[];
for(let l=0;l<L;l++){geoms.push([]);centers.push([]);rads.push([])}
const chunkDiam=2*Math.sqrt(4/N);
const sc=1/(chunkDiam*1.5);
for(let c=0;c<N;c++){
const fl=facesOf[c];
if(!fl.length){dirs.push(null);nb.push([]);for(let l=0;l<L;l++){geoms[l].push(null);centers[l].push(null);rads[l].push(0)}continue}
let dx=0,dy=0,dz=0;
for(let i=0;i<fl.length;i++){dx+=fcen[fl[i]*3];dy+=fcen[fl[i]*3+1];dz+=fcen[fl[i]*3+2]}
const dl=Math.hypot(dx,dy,dz);dx/=dl;dy/=dl;dz/=dl;
dirs.push(new THREE.Vector3(dx,dy,dz));
nb.push(Array.from(nbSet[c]));
let rx=0,ry=1,rz=0;if(Math.abs(dy)>0.9){rx=1;ry=0}
let ux=ry*dz-rz*dy,uy=rz*dx-rx*dz,uz=rx*dy-ry*dx;
const ul=Math.hypot(ux,uy,uz);ux/=ul;uy/=ul;uz/=ul;
const vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux;
const jx=(rng()-0.5)*0.16,jy=(rng()-0.5)*0.16;
for(let l=0;l<L;l++){
const r1=1-l*thick,r0=r1-thick,cr=(r0+r1)/2;
const cx=dx*cr,cy=dy*cr,cz=dz*cr;
const P=[],Nn=[],U=[];
const vert=(x,y,z,nx,ny,nz)=>{P.push(x-cx,y-cy,z-cz);Nn.push(nx,ny,nz);U.push(0.5+jx+(x*ux+y*uy+z*uz)*sc,0.5+jy+(x*vx+y*vy+z*vz)*sc)};
for(let i=0;i<fl.length;i++){
const f=fl[i];
const ia=F[f*3]*3,ib=F[f*3+1]*3,ic=F[f*3+2]*3;
const ax=V[ia],ay=V[ia+1],az=V[ia+2],bx=V[ib],by=V[ib+1],bz=V[ib+2],qx=V[ic],qy=V[ic+1],qz=V[ic+2];
vert(ax*r1,ay*r1,az*r1,ax,ay,az);vert(bx*r1,by*r1,bz*r1,bx,by,bz);vert(qx*r1,qy*r1,qz*r1,qx,qy,qz);
vert(ax*r0,ay*r0,az*r0,-ax,-ay,-az);vert(qx*r0,qy*r0,qz*r0,-qx,-qy,-qz);vert(bx*r0,by*r0,bz*r0,-bx,-by,-bz);
for(let e=0;e<3;e++){
const o=nbFace[f*3+e];
if(o>=0&&fcell[o]===c)continue;
const ip=F[f*3+e]*3,iq=F[f*3+(e+1)%3]*3;
const px=V[ip],py=V[ip+1],pz=V[ip+2],qx2=V[iq],qy2=V[iq+1],qz2=V[iq+2];
const p1x=px*r1,p1y=py*r1,p1z=pz*r1,q1x=qx2*r1,q1y=qy2*r1,q1z=qz2*r1,p0x=px*r0,p0y=py*r0,p0z=pz*r0,q0x=qx2*r0,q0y=qy2*r0,q0z=qz2*r0;
const e1x=p0x-p1x,e1y=p0y-p1y,e1z=p0z-p1z,e2x=q0x-p1x,e2y=q0y-p1y,e2z=q0z-p1z;
let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;
const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
vert(p1x,p1y,p1z,nx,ny,nz);vert(p0x,p0y,p0z,nx,ny,nz);vert(q0x,q0y,q0z,nx,ny,nz);
vert(p1x,p1y,p1z,nx,ny,nz);vert(q0x,q0y,q0z,nx,ny,nz);vert(q1x,q1y,q1z,nx,ny,nz);
}
}
const g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));
g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(Nn),3));
g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));
g.computeBoundingSphere();
geoms[l].push(g);
centers[l].push(new THREE.Vector3(cx,cy,cz));
rads[l].push(g.boundingSphere.radius);
}
}
return{L,N,geoms,centers,rads,nb,dirs};
}

const ball={cfg:null,cache:null,R:1.3,group:new THREE.Group(),cells:[],attached:[],left:0,total:0,yaw:0,pitch:0,squash:0};
ball.group.rotation.order='YXZ';
scene.add(ball.group);
const meshPool=[];
const loose=[];
const kicks=[];
const dummyGeo=new THREE.BufferGeometry();
function makeChunkMesh(){const m=new THREE.Mesh(dummyGeo,matSets[0][0]);m.castShadow=true;return m}

const itemGroup=new THREE.Group();
scene.add(itemGroup);
const coreMat=new THREE.MeshStandardMaterial({color:0xffd24a,emissive:0xffa21a,emissiveIntensity:0.6,roughness:0.25,metalness:0.6});
const coreMesh=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),coreMat);
coreMesh.castShadow=true;
itemGroup.add(coreMesh);

function releaseMesh(m){
if(m.parent)m.parent.remove(m);
m.userData.ch=null;m.visible=true;m.scale.set(1,1,1);m.quaternion.identity();
meshPool.push(m);
}
function clearBall(){
for(let i=0;i<ball.cells.length;i++){
const cell=ball.cells[i];
if(!cell)continue;
for(let l=0;l<cell.chunks.length;l++){if(cell.chunks[l].att)releaseMesh(cell.chunks[l].mesh)}
}
for(let i=loose.length-1;i>=0;i--)releaseMesh(loose[i].mesh);
loose.length=0;kicks.length=0;ball.cells.length=0;ball.attached.length=0;
}

function buildBall(cfg){
clearBall();
const cache=getCache(cfg.L,cfg.N,CONFIG.ball.sub,cfg.seed);
ball.cfg=cfg;ball.cache=cache;ball.R=cfg.R;
ball.group.scale.setScalar(cfg.R);
ball.group.position.set(0,cfg.R,0);
ball.yaw=0;ball.pitch=0.1;ball.squash=0;
paintBall(cfg.color);
for(let c=0;c<cache.N;c++){
if(!cache.dirs[c]){ball.cells.push(null);continue}
const cell={idx:c,top:0,chunks:[],nb:cache.nb[c]};
for(let l=0;l<cfg.L;l++){
const m=meshPool.pop()||makeChunkMesh();
m.geometry=cache.geoms[l][c];
m.material=matSets[l][0];
m.position.copy(cache.centers[l][c]);
m.quaternion.identity();m.scale.set(1,1,1);m.visible=true;m.castShadow=true;
const hp=CONFIG.ball.hp*cfg.hpMul;
const ch={mesh:m,layer:l,cell:cell,hp:hp,max:hp,level:0,att:true,kick:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,rad:0.2,age:0,rest:0,fade:0,clean:false,dn:6,dsz:1,col:l};
m.userData.ch=ch;
ball.group.add(m);
cell.chunks.push(ch);
ball.attached.push(m);
}
ball.cells.push(cell);
}
ball.left=ball.attached.length;ball.total=ball.left;
itemGroup.position.set(0,cfg.R,0);
itemGroup.scale.setScalar(cfg.R*0.28);
itemGroup.rotation.set(0,0,0);
bus.emit('ballBuilt',cfg);
}
