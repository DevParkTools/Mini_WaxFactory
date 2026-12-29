'use strict';
let T=0;
const timeCtl={scale:1,slowT:0,photoSlow:false};
const combo={val:0,count:0,t:-99,fever:0,max:0};
const round={gold:0,idx:0,total:4,items:[],ballGold:0,mode:'normal',boss:0,tut:false,xp:0,cleared:0,t:0,score:0};
const RUSH={sec:60,rotate:1.5,auto:0.6,slow:0.5,key:'waxfactory.rushbest'};
let phase='break',phaseT=0,curTool='hand',curLv=1; const toolLv=save.tools;
const toolLocked=k=>(CONFIG.tools[k].lv||1)>curLv;
const dur={},broken={},toolCd={};
const TO=CONFIG.toolOrder;
function resetTools(){for(let i=0;i<TO.length;i++){const k=TO[i];dur[k]=CONFIG.tools[k].dur?CONFIG.tools[k].dur*(1+0.2*(toolLv[k]-1)):1;broken[k]=false;toolCd[k]=-9}}
resetTools();
