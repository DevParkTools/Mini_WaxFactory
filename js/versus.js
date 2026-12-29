'use strict';
Versus.setup({
  game: 'Mini_WaxFactory', title: '감정사 대전', desc: '60초 동안 공을 깨서 더 비싼 물건을 찾으면 이깁니다. 1500점마다 상대 감정소에 공이 굴러 들어갑니다.',
  rule: 'score', time: 60, aiScore: [3500, 7000, 12000], aiStep: 10, attackEvery: 1500, attackText: '경쟁 쇠똥구리의 공이 굴러옵니다',
  theme: { accent: '#ee5f1f', accentInk: '#fff', bg: '#fff3d9', ink: '#4a2c12', line: '#4a2c12', font: 'Title,system-ui,sans-serif' },
  getScore: () => round.score,
  onPrepare: () => {
    replaceSave(defaultSave(), false);
    if (state !== 'title') toTitle();
    startRound('rush');
    frozen = true;
  },
  onStart: () => { frozen = false; },
  onAttack: (n) => { Versus.splat('💩', Math.min(9, 4 + n * 2)); sfxBoing(); },
  onEnd: () => {
    frozen = true;
    holds.length = 0;
  },
  onExit: () => {
    frozen = false;
    toTitle();
  }
});
Versus.button('btn alt cv-go', '⚔️ 감정사 대전', $('btnRush'));
Versus.rotateTitle($('scrCover'));
