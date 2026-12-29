'use strict';
const AU={ctx:null,master:null,bgm:null,sfx:null,tv:[],nv:[],ti:0,ni:0,drill:null,bass:null,lead:null,last:{},step:0,next:0};
let adBusy=false;
const mtof=m=>440*Math.pow(2,(m-69)/12);
function auVol(){
if(!AU.ctx)return;
const t0=AU.ctx.currentTime,duck=(state==='pause'||adBusy)?0.3:1;
AU.master.gain.setTargetAtTime(S.master/100,t0,0.05);
AU.bgm.gain.setTargetAtTime(S.bgm/100*0.3*duck,t0,0.12);
AU.sfx.gain.setTargetAtTime(S.sfx/100*0.9,t0,0.05);
}
function auInit(){
if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}
const C=window.AudioContext||window.webkitAudioContext;
if(!C)return;
const ctx=new C();
AU.ctx=ctx;
const comp=ctx.createDynamicsCompressor();comp.connect(ctx.destination);
AU.master=ctx.createGain();AU.master.connect(comp);
AU.bgm=ctx.createGain();AU.bgm.connect(AU.master);
AU.sfx=ctx.createGain();AU.sfx.connect(AU.master);
const nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=nb.getChannelData(0);
for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
for(let i=0;i<12;i++){const o=ctx.createOscillator(),g=ctx.createGain();g.gain.value=0;o.connect(g);g.connect(AU.sfx);o.start();AU.tv.push({o,g})}
for(let i=0;i<6;i++){const s=ctx.createBufferSource();s.buffer=nb;s.loop=true;const f=ctx.createBiquadFilter(),g=ctx.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(AU.sfx);s.start(0,Math.random());AU.nv.push({s,f,g})}
{const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain(),lf=ctx.createOscillator(),lg=ctx.createGain();o.type='sawtooth';o.frequency.value=95;f.type='lowpass';f.frequency.value=850;g.gain.value=0;lf.frequency.value=38;lg.gain.value=22;lf.connect(lg);lg.connect(o.frequency);o.connect(f);f.connect(g);g.connect(AU.sfx);o.start();lf.start();AU.drill={o,g}}
for(const nm of ['bass','lead']){const o=ctx.createOscillator(),g=ctx.createGain();o.type=nm==='bass'?'triangle':'sine';g.gain.value=0;o.connect(g);g.connect(AU.bgm);o.start();AU[nm]={o,g}}
auVol();
AU.next=ctx.currentTime+0.1;
setInterval(bgmTick,100);
}
function tone(type,f0,f1,dur,vol,delay){
const c=AU.ctx;
if(!c||c.state!=='running')return;
const v=AU.tv[AU.ti=(AU.ti+1)%AU.tv.length],t0=c.currentTime+(delay||0);
v.o.type=type;
v.o.frequency.cancelScheduledValues(t0);v.o.frequency.setValueAtTime(f0,t0);
if(f1!==f0)v.o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
v.g.gain.cancelScheduledValues(t0);v.g.gain.setValueAtTime(0.0001,t0);v.g.gain.linearRampToValueAtTime(vol,t0+0.006);v.g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
}
function noise(ft,freq,qq,dur,vol,delay){
const c=AU.ctx;
if(!c||c.state!=='running')return;
const v=AU.nv[AU.ni=(AU.ni+1)%AU.nv.length],t0=c.currentTime+(delay||0);
v.f.type=ft;v.f.Q.value=qq;
v.f.frequency.cancelScheduledValues(t0);v.f.frequency.setValueAtTime(freq,t0);v.f.frequency.exponentialRampToValueAtTime(Math.max(60,freq*0.5),t0+dur);
v.g.gain.cancelScheduledValues(t0);v.g.gain.setValueAtTime(0.0001,t0);v.g.gain.linearRampToValueAtTime(vol,t0+0.004);v.g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
}
function thr(name,ms){const n=performance.now();if(n-(AU.last[name]||0)<ms)return false;AU.last[name]=n;return true}
const tf=()=>TEXF[(ball.cfg&&ball.cfg.type)||'soft'];
function sfxHit(tk){
if(!thr('hit'+tk,35))return;
const f=tf();
if(tk==='hand'){noise('lowpass',900*f,0.7,0.07,0.5);tone('sine',170*f,80,0.09,0.55)}
else if(tk==='hammer'){tone('sine',120*f,40,0.22,0.95);noise('bandpass',1100*f,1.2,0.14,0.6);tone('triangle',260*f,110,0.1,0.3,0.03)}
else if(tk==='tweezers'){tone('triangle',1900*f,1300,0.05,0.35);noise('highpass',4200,0.8,0.03,0.3)}
else if(tk==='chisel'){tone('square',620*f,300,0.08,0.4);noise('bandpass',3200*f,3,0.05,0.4);tone('triangle',180*f,70,0.12,0.5)}
else if(tk==='torch')noise('lowpass',1800*f,0.8,0.05,0.14);
else noise('bandpass',2600*f,2,0.04,0.16);
}
function sfxCrack(){if(!thr('crack',40))return;const f=tf();noise('highpass',2600*f,0.9,0.05,0.35);tone('square',900*f,400,0.04,0.12)}
function sfxDetach(clean){
if(!thr('det',40))return;
const f=tf();
if(clean){tone('sine',520,880,0.12,0.35);tone('sine',1040,1500,0.08,0.18,0.04)}
else{noise('bandpass',700*f,1,0.16,0.5);tone('sine',300*f,120,0.12,0.4)}
}
function sfxShatter(){
if(!thr('shat',45))return;
const f=tf();
noise('bandpass',rnd(900,2600)*f,1.4,0.25,0.4);
tone('sine',rnd(1400,3200)*f,rnd(900,1500),0.09,0.14,0.02);
if(Math.random()<0.6)tone('sine',rnd(1800,3600),rnd(1000,2000),0.08,0.1,0.06);
}
function sfxGold(){if(!thr('gold',70))return;tone('square',988,1319,0.08,0.1)}
function sfxArp(base,n,step,type,vol){const sc=[0,4,7,12,16,19,24,28];for(let i=0;i<n;i++)tone(type,base*Math.pow(2,sc[i%8]/12),base*Math.pow(2,sc[i%8]/12),0.22,vol,i*step)}
function sfxReveal(r){sfxArp(523,3+r*2,0.07,'triangle',0.25);if(r>=2)noise('highpass',5000,0.7,0.5,0.25,0.1);if(r===3)sfxArp(1046,5,0.06,'sine',0.18)}
function sfxFever(){sfxArp(440,4,0.05,'square',0.12)}
function sfxLevel(){sfxArp(392,5,0.08,'triangle',0.28)}
function sfxAch(){tone('sine',880,880,0.12,0.25);tone('sine',1320,1320,0.2,0.25,0.1)}
function sfxBreak(){tone('sawtooth',320,50,0.5,0.45);noise('bandpass',500,1,0.3,0.5)}
function sfxBoing(){tone('sine',250,900,0.18,0.3)}
function sfxClick(){tone('triangle',700,500,0.05,0.2)}
function sfxSlow(){tone('sine',200,50,0.8,0.5);noise('lowpass',400,0.5,0.8,0.3)}
const LEAD=[2,-1,4,-1,3,-1,2,-1,1,-1,3,-1,2,-1,0,-1,0,-1,2,-1,4,-1,5,-1,4,-1,3,-1,2,-1,-1,-1];
const PENT=[60,62,64,67,69,72,74];
const ROOT=[48,45,41,43];
function bgmTick(){
const c=AU.ctx;
if(!c||c.state!=='running'||document.hidden)return;
const sd=60/92/2;
if(AU.next<c.currentTime-1)AU.next=c.currentTime+0.05;
while(AU.next<c.currentTime+0.3){
const s=AU.step%32,t0=AU.next;
if(s%4===0){
const m=ROOT[(s>>3)&3]+(s%8===4?7:0);
AU.bass.o.frequency.setValueAtTime(mtof(m),t0);
AU.bass.g.gain.cancelScheduledValues(t0);AU.bass.g.gain.setValueAtTime(0.0001,t0);AU.bass.g.gain.linearRampToValueAtTime(0.5,t0+0.02);AU.bass.g.gain.exponentialRampToValueAtTime(0.0001,t0+0.55);
}
const li=LEAD[s];
if(li>=0){
AU.lead.o.frequency.setValueAtTime(mtof(PENT[li]+12),t0);
AU.lead.g.gain.cancelScheduledValues(t0);AU.lead.g.gain.setValueAtTime(0.0001,t0);AU.lead.g.gain.linearRampToValueAtTime(0.22,t0+0.01);AU.lead.g.gain.exponentialRampToValueAtTime(0.0001,t0+0.3);
}
AU.step++;AU.next+=sd;
}
}
let drillOn=false;
function drillAudio(){
if(!AU.ctx)return;
let on=false;
if(state==='play'&&phase==='break'&&!frozen&&CONFIG.tools[curTool].hold&&!broken[curTool]&&holds.length>0)on=true;
if(on!==drillOn){drillOn=on;AU.drill.g.gain.setTargetAtTime(on?(curTool==='torch'?0.12:0.22):0,AU.ctx.currentTime,0.04)}
}
const canVib=typeof navigator.vibrate==='function';
let lastVib=0;
