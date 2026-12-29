'use strict';
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xffc95e);
scene.fog=new THREE.Fog(0x24192e,16,38);
const camera=new THREE.PerspectiveCamera(CONFIG.camera.fov,1,0.1,80);

const hemi=new THREE.HemisphereLight(0xfff1e0,0x3a2a50,0.8);
scene.add(hemi);
const keyLight=new THREE.DirectionalLight(0xfff0d8,2.4);
keyLight.position.set(4,9,5);
keyLight.castShadow=true;
keyLight.shadow.mapSize.set(1024,1024);
keyLight.shadow.camera.left=-5; keyLight.shadow.camera.right=5; keyLight.shadow.camera.top=5; keyLight.shadow.camera.bottom=-5;
keyLight.shadow.camera.near=1; keyLight.shadow.camera.far=24;
keyLight.shadow.bias=-0.0006; keyLight.shadow.normalBias=0.02;
scene.add(keyLight);
const rimLight=new THREE.PointLight(0x9fc4ff,38,20,2);
rimLight.position.set(-4,3.5,-3);
scene.add(rimLight);
const fillLight=new THREE.PointLight(0xffb98a,24,18,2);
fillLight.position.set(3.5,2.2,4);
scene.add(fillLight);

function makeEnv(){
const c=document.createElement('canvas');c.width=512;c.height=256;
const g=c.getContext('2d');
const gr=g.createLinearGradient(0,0,0,256);
gr.addColorStop(0,'#fff6e8');gr.addColorStop(0.45,'#a99ac8');gr.addColorStop(1,'#2a1d3a');
g.fillStyle=gr;g.fillRect(0,0,512,256);
g.fillStyle='#fff';
g.fillRect(60,50,70,40);g.fillRect(250,30,110,34);g.fillRect(400,70,50,60);
g.fillStyle='#ffd7a8';g.fillRect(170,90,40,30);
const tex=new THREE.CanvasTexture(c);
tex.mapping=THREE.EquirectangularReflectionMapping;
tex.colorSpace=THREE.SRGBColorSpace;
const pm=new THREE.PMREMGenerator(renderer);
scene.environment=pm.fromEquirectangular(tex).texture;
tex.dispose();pm.dispose();
}
makeEnv();

const roomMats={floor:new THREE.MeshStandardMaterial({color:0x5a4670,roughness:0.75,metalness:0.05}),disk:new THREE.MeshStandardMaterial({color:0x7a62a0,roughness:0.5,metalness:0.1}),wall:new THREE.MeshStandardMaterial({color:0x3a2a52,roughness:0.9})};
const floorMesh=new THREE.Mesh(new THREE.CircleGeometry(16,48),roomMats.floor);
floorMesh.rotation.x=-Math.PI/2; floorMesh.position.y=-0.002; floorMesh.receiveShadow=true;
scene.add(floorMesh);
const diskMesh=new THREE.Mesh(new THREE.CircleGeometry(2.7,48),roomMats.disk);
diskMesh.rotation.x=-Math.PI/2; diskMesh.position.y=0.002; diskMesh.receiveShadow=true;
scene.add(diskMesh);
const wallMesh=new THREE.Mesh(new THREE.PlaneGeometry(40,14),roomMats.wall);
wallMesh.position.set(0,6,-9);
scene.add(wallMesh);
