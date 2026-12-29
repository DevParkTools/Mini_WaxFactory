'use strict';
const bus={h:{},on(e,f){(this.h[e]||(this.h[e]=[])).push(f)},emit(e,a,b,c,d){const l=this.h[e];if(l)for(let i=0;i<l.length;i++)l[i](a,b,c,d)}};

const S={master:80,bgm:60,sfx:85,vibration:true,quality:'auto',fps:'auto',res:100,shadows:true,particles:100,shake:100,joySize:100,joyX:8,joyY:18,joyInvert:false,sens:100,keys:{left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',hit:'Space',prev:'KeyQ',next:'KeyE',pause:'Escape',fs:'KeyF'},oneHand:false,colorblind:false,lang:'ko',showFps:false};

const I18N={
ko:{title:'쇠똥구리 감정소',tag:'부수고 · 까고 · 뭐 나오나 구경하는 힐링 공장',start:'감정 시작',resume:'계속하기',pause:'일시정지',quit:'타이틀로',result:'정산',again:'한 판 더',next:'다음 공',resultLine:'이번 판 골드',ballWord:'공'},
en:{title:'Wax Ball Factory',tag:'Smash it, peel it, see what pops out. Pure chill',start:'Clock in',resume:'Resume',pause:'Paused',quit:'To title',result:'Payday',again:'One more',next:'Next ball',resultLine:'Gold this run',ballWord:'Ball'}
};
const t=k=>(I18N[S.lang]&&I18N[S.lang][k])||I18N.ko[k]||k;
function applyLang(){document.documentElement.lang=S.lang;const els=document.querySelectorAll('[data-i18n]');for(let i=0;i<els.length;i++){els[i].textContent=t(els[i].getAttribute('data-i18n'))}}

const SCHEMA={master:[0,100],bgm:[0,100],sfx:[0,100],vibration:'b',quality:['low','medium','high','auto'],fps:['30','60','auto'],res:[50,100],shadows:'b',particles:[25,150],shake:[0,100],joySize:[60,140],joyX:[0,100],joyY:[0,100],joyInvert:'b',sens:[30,200],oneHand:'b',colorblind:'b',lang:['ko','en'],showFps:'b'};
const KEYCODE=/^(Key[A-Z]|Digit\d|Numpad\d|Arrow(Left|Right|Up|Down)|Space|Enter|Tab|Backquote|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Comma|Period|Slash|F\d{1,2}|Escape)$/;
