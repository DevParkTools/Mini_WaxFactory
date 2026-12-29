'use strict';
const CONFIG={
version:1,
saveKey:'waxfactory.save',
settingsKey:'waxfactory.settings',
slots:3,
dexMax:80,
roomMax:5,
bossMax:5,
dtMax:0.05,
step:1/60,
maxSteps:4,
pixelRatioCap:2,
pixelRatioMin:0.55,
gravity:15,
restitution:0.3,
floorY:0,
tableRadius:5,
camera:{fov:40,pitch:0.36,fit:1.72,shake:0.025},
palette:[0x9a6230,0xb07a3a,0x7d5a2c,0x8a7a34,0x6f4a26,0xa8683c,0x94703a,0xc08a4a],
ball:{core:0.42,sub:3,hp:3},
tools:{
hand:{dmg:1,cd:0.11,splash:0,deb:[7,0.55],spd:2.4,shake:0.18,vib:[10],gain:5,power:2.4,icon:'✋',dur:0},
hammer:{dmg:2.1,cd:0.45,splash:0.5,deb:[15,1],spd:4.2,shake:0.85,vib:[40],gain:14,power:5,icon:'🔨',dur:26},
tweezers:{dmg:1,cd:0.17,splash:0,peel:true,deb:[4,0.8],spd:2,shake:0.12,vib:[6],gain:7,power:1.8,icon:'🥢',dur:48},
drill:{dmg:0.36,cd:0.07,splash:0,hold:true,deb:[2,0.3],spd:1.6,shake:0.1,vib:[5],gain:1.6,power:1.4,icon:'🪛',dur:220},
chisel:{dmg:3.4,cd:0.55,splash:0,deb:[11,0.9],spd:3.6,shake:0.6,vib:[28],gain:12,power:6,icon:'⛏️',dur:20,lv:4},
torch:{dmg:0.62,cd:0.09,splash:0.4,hold:true,deb:[3,0.35],spd:1.4,shake:0.1,vib:[4],gain:1.8,power:1.2,icon:'🔥',dur:150,lv:7}
},
toolOrder:['hand','hammer','tweezers','drill','chisel','torch'],
upgrade:{dmgPerLv:0.22,maxLv:7},
combo:{window:1.3,decay:16,fever:5,feverDmg:1.5,feverGold:2,goldPerStack:0.04,maxStack:50},
slowmo:{scale:0.25,time:1.5},
reveal:{rotate:3.4,zoom:0.72,auto:5},
pieces:{rest:0.9,fade:0.5,ttl:7},
debris:{cap:{low:260,medium:520,high:900},life:[1.1,2.1],size:0.055},
gold:{base:3,layer:2,clear:40}
};

const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a);
const TAU=Math.PI*2;
const ease=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
