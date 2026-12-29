'use strict';
const Look=(()=>{
const skyFx=GFX.sky(renderer,scene);
const blur=GFX.radial(renderer);
const ao=GFX.ssao(renderer,scene,0.55,1.4);
const SKY=[
{top:'#5fb0d8',bottom:'#ffdf9a',sunColor:'#ffd27a',sun:[0.32,0.3,-1],cover:0.46},
{top:'#0b1236',bottom:'#3a4c8c',sunColor:'#8fa4ff',sun:[-0.3,0.34,-1],cover:0.3,cloud:'#5d6cae',star:0.9},
{top:'#3aa3d0',bottom:'#c8f0ee',sunColor:'#fff3c0',sun:[0.32,0.36,-1],cover:0.56},
{top:'#7fb2d6',bottom:'#eef7fb',sunColor:'#ffffff',sun:[-0.3,0.3,-1],cover:0.66},
{top:'#7a3f6e',bottom:'#ff9a4f',sunColor:'#ffb04a',sun:[0.24,0.16,-1],cover:0.5,cloud:'#ffc9a0'}
];
const flare=GFX.flare(scene,skyFx.dir,0xffe0a0,0.45);
scene.background=null;
wallMesh.visible=false;
const hm=GFX.heightMap(64,1234,4);
floorMesh.geometry.dispose();
floorMesh.geometry=GFX.terrain(110,110,64,64,(x,z)=>hm(x/60,z/60)*7*THREE.MathUtils.smoothstep(Math.hypot(x,z*1.05),9.5,34)*(z>4?0:1));
floorMesh.rotation.x=0;
GFX.triplanar(roomMats.floor,0.16,0.34);
GFX.triplanar(roomMats.disk,0.3,0.4);
for(let l=0;l<matSets.length;l++)for(let k=0;k<3;k++)GFX.triplanar(matSets[l][k],0.7,0.5,true);
let turn=0;
return{
room(i){const s=SKY[i];skyFx.bake(s);scene.fog.color.set(s.bottom);flare.mat.uniforms.uCol.value.set(s.sunColor);},
kick(v){blur.kick(Math.min(1,v));},
step(dt){
turn+=dt*0.0008;
skyFx.turn(turn);
flare.mesh.visible=GFX.level()<2;
blur.step(dt);
},
post(){ao.draw(camera);if(S.shake!==0&&S.shake!==false)blur.full(blur.k,0.5,0.5);}
};
})();
