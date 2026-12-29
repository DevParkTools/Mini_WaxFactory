const beetleSet = () => S;
const pctInt = (v) => Math.round(v) + '%';
DPQuality.seed({ low: 'low', medium: 'mid', high: 'high' }[S.quality]);
DPQuality.onChange(() => { applyAuto(); });
DPSettings.setup({
  theme: { bg: '#fff3d9', text: '#4a2c12', accent: '#ee5f1f', accentText: '#fff', line: '#4a2c12', off: '#cfb48c' },
  onChange: (r) => onSet(r.key),
  onClose: persistNow,
  rows: () => [
    setRow('sound', 'range', '전체 소리', beetleSet, 'master', { key: 'master', max: 100, step: 5, format: pctInt }),
    setRow('sound', 'range', '배경음', beetleSet, 'bgm', { key: 'bgm', max: 100, step: 5, format: pctInt }),
    setRow('sound', 'range', '효과음', beetleSet, 'sfx', { key: 'sfx', max: 100, step: 5, format: pctInt, done: sfxClick }),
    setFlag('screen', '특수 효과', () => GFX, 'on', { hint: '꺼지면 화면이 단순해지고 배터리를 아낍니다' }),
    setRow('screen', 'range', '화면 흔들림', beetleSet, 'shake', { max: 100, step: 5, format: pctInt }),
    setRow('screen', 'range', '효과 양', beetleSet, 'particles', { key: 'particles', min: 25, max: 150, step: 5, format: pctInt }),
    setFlag('screen', '그림자', beetleSet, 'shadows', { key: 'shadows' }),
    setFlag('screen', '색약 모드', beetleSet, 'colorblind', { key: 'colorblind' }),
    setRow('screen', 'choice', '프레임 제한', beetleSet, 'fps', { options: [['auto', '자동'], ['30', '30'], ['60', '60']], hint: '30으로 낮추면 배터리를 아낍니다' }),
    setRow('control', 'range', '감도', beetleSet, 'sens', { min: 30, max: 200, step: 10, format: pctInt }),
    setRow('control', 'range', '버튼 크기', beetleSet, 'joySize', { key: 'joySize', min: 60, max: 140, step: 5, format: pctInt }),
    setRow('control', 'range', '조이스틱 가로 위치', beetleSet, 'joyX', { key: 'joyX', max: 100, step: 5, format: pctInt }),
    setRow('control', 'range', '조이스틱 세로 위치', beetleSet, 'joyY', { key: 'joyY', max: 100, step: 5, format: pctInt }),
    setFlag('control', '조이스틱 방향 반전', beetleSet, 'joyInvert'),
    setFlag('control', '왼손 모드', beetleSet, 'oneHand', { key: 'oneHand', hint: '조이스틱과 도구를 오른쪽에 모읍니다' }),
    setFlag('control', '진동', beetleSet, 'vibration', { key: 'vibration', when: () => canVib }),
    ...KEY_ACTIONS.map((a) => setKey(t('key_' + a), a, () => S.keys, keyLabel, persist)),
    { tab: 'control', type: 'button', label: 'PC 키 되돌리기', text: '되돌리기', when: () => !IS_TOUCH, run: () => { S.keys = JSON.parse(JSON.stringify(DEFAULT_KEYS)); persist(); } },
    setRow('game', 'choice', '언어', beetleSet, 'lang', { key: 'lang', options: [['ko', '한국어'], ['en', 'English']] }),
    { tab: 'game', type: 'button', label: '촬영 모드', text: '켜기', close: true, when: () => !Versus.on, run: startPhoto },
    { tab: 'game', type: 'button', label: '세이브 내보내기', text: '복사', when: () => curSlot > 0, run: exportSave },
    { tab: 'game', type: 'button', label: '세이브 가져오기', text: '열기', close: true, when: () => curSlot > 0, run: importSave },
    { tab: 'game', type: 'button', label: '데이터 초기화', text: '초기화', danger: true, when: () => curSlot > 0, run: () => { replaceSave(defaultSave(), false); toast(t('resetData'), 'ok'); } }
  ]
});
applyAuto();
