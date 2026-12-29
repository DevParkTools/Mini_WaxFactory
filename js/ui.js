'use strict';
const flat={hand:0,hammer:0,tweezers:0,drill:0};

const goldTxt=$('goldTxt'),comboNum=$('comboNum'),comboFill=$('comboFill'),comboBar=$('comboBar'),ballTxt=$('ballTxt');
let hudGold=-1,hudCombo=-1,hudBar=-1;
function hudUpdate(){
if(hudGold!==save.gold){hudGold=save.gold;goldTxt.textContent=save.gold}
const cn=combo.count;
if(hudCombo!==cn){hudCombo=cn;comboNum.textContent=cn>1?cn:''}
const b=Math.round(combo.val*2)/2;
if(hudBar!==b){hudBar=b;comboFill.style.transform='scaleX('+(b/100)+')'}
}
const toolsEl=$('tools'),toolBtns={};
function buildToolBar(){
for(let i=0;i<TO.length;i++){
const k=TO[i];
const b=document.createElement('button');
b.className='tool';b.setAttribute('data-tool',k);
b.innerHTML='<span class="key">'+(i+1)+'</span><span class="lv"></span>'+CONFIG.tools[k].icon+'<span class="dur"><b></b></span>';
b.addEventListener('pointerdown',e=>{e.stopPropagation();selectTool(k)});
toolsEl.appendChild(b);
toolBtns[k]={el:b,bar:b.querySelector('.dur b'),lv:b.querySelector('.lv'),last:-1};
if(CONFIG.tools[k].dur===0)b.querySelector('.dur').style.display='none';
}
}
buildToolBar();
function toolHud(){
for(let i=0;i<TO.length;i++){
const k=TO[i],tb=toolBtns[k];
const r=CONFIG.tools[k].dur?dur[k]/(CONFIG.tools[k].dur*(1+0.2*(toolLv[k]-1))):1;
const rr=Math.round(clamp(r,0,1)*50)/50;
if(tb.last!==rr){tb.last=rr;tb.bar.style.transform='scaleX('+rr+')';tb.bar.style.background=rr<0.25?'#ff5a5a':'#6dff9a'}
tb.el.classList.toggle('on',k===curTool);
tb.el.classList.toggle('broken',broken[k]);
const lk=toolLocked(k);tb.el.classList.toggle('lock',lk);tb.lv.textContent=lk?'🔒':(toolLv[k]>1?'Lv'+toolLv[k]:'');
}
}
function selectTool(k){
if(toolLocked(k)){toast(t('needLv').replace('{n}',CONFIG.tools[k].lv),'bad');return}
if(broken[k]){bus.emit('brokenTap',k);return}
if(curTool===k)return;
curTool=k;toolHud();bus.emit('toolSel',k);
}

const fxEl=$('fx');
const fts=[]; let ftIdx=0;
for(let i=0;i<14;i++){const d=document.createElement('div');d.className='ft';fxEl.appendChild(d);fts.push(d)}
const projV=new THREE.Vector3();
let camW=1,camH=1;
function floatText(text,wx,wy,wz,color){
const d=fts[ftIdx];ftIdx=(ftIdx+1)%fts.length;
projV.set(wx,wy,wz).project(camera);
d.classList.remove('go');
d.textContent=text;d.style.color=color||'#fff';
d.style.left=((projV.x*0.5+0.5)*camW)+'px';d.style.top=((-projV.y*0.5+0.5)*camH)+'px';
void d.offsetWidth;
d.classList.add('go');
}
