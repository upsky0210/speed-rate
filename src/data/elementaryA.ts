import type { GeometryProblem } from '../types/geometry';
import { B, C, problem, step, show, showAll, draw, pop, hide, hideAll, hl, mv, mv1, flash } from './builder';

const SRC = '六年級・南一第七單元';

/* ---------- 1. 速率是什麼 ---------- */
function e1(): GeometryProblem {
  const b = new B();
  b.line('trk1', 100, 190, 700, 190, { w: 5 })
    .line('trk2', 100, 270, 700, 270, { w: 5 })
    .line('startL', 100, 150, 100, 310, { color: C.dark, w: 4 })
    .line('endL', 700, 150, 700, 310, { color: C.red, w: 4, dashed: true })
    .label('sT', 100, 135, '起點', { size: 16 })
    .label('eT', 700, 135, '終點 100 公尺', { size: 16, color: C.red })
    .runner('a', 100, 170, C.blue, '甲')
    .runner('o', 100, 250, C.pink, '乙')
    .label('aT10', 640, 215, '甲 10 秒', { color: C.blue, bg: '#eff6ff', size: 17 })
    .label('oT20', 640, 295, '乙 20 秒', { color: C.pink, bg: '#fdf2f8', size: 17 })
    .label('cmp1', 400, 345, '距離一樣 → 時間少的比較快', { color: C.green, size: 21, bg: '#ecfdf5' })
    .label('aD', 640, 215, '甲 10 秒跑 100 公尺', { color: C.blue, bg: '#eff6ff', size: 17 })
    .label('oD', 400, 295, '乙 10 秒只跑 50 公尺', { color: C.pink, bg: '#fdf2f8', size: 17 })
    .label('cmp2', 400, 345, '時間一樣 → 走得遠的比較快', { color: C.green, size: 21, bg: '#ecfdf5' })
    .label('rateA', 400, 120, '甲：每 1 秒跑 10 公尺', { color: C.blue, size: 21, bg: '#eff6ff' })
    .label('rateO', 400, 340, '乙：每 1 秒跑 5 公尺', { color: C.pink, size: 21, bg: '#fdf2f8' });
  b.els.forEach((e) => {
    if (['aD', 'oD', 'cmp1', 'cmp2', 'aT10', 'oT20', 'rateA', 'rateO'].includes(e.id)) e.initialVisible = false;
  });

  return problem({
    id: 'e1-meaning',
    title: '速率是什麼？怎麼比快慢',
    grade: 'elementary',
    topic: '速率意義',
    source: SRC,
    statement: '甲、乙兩人比賽跑 100 公尺。甲跑 10 秒、乙跑 20 秒，誰比較快？怎麼比才公平？',
    answer: '甲比較快（甲每秒 10 公尺、乙每秒 5 公尺）',
    keyTakeaway: '要公平比快慢，必須固定「距離」比時間，或固定「時間」比距離。',
    formulaSteps: [
      { label: '同距離比時間', expression: '100 公尺：甲 10 秒、乙 20 秒', result: '甲較快', color: C.blue },
      { label: '同時間比距離', expression: '10 秒：甲 100 公尺、乙 50 公尺', result: '甲較快', color: C.green },
      { label: '每秒走多遠', expression: '100 ÷ 10 與 100 ÷ 20', result: '10 與 5 公尺／秒', color: C.pink },
    ],
    b,
    steps: [
      step('s1', '準備比賽', '甲、乙兩人要比賽跑一百公尺。怎麼比，才知道誰比較快呢？', 6, [
        ...showAll(['trk1', 'trk2', 'startL', 'endL', 'sT', 'eT'], 0, 0.25), pop('a', 1.6), pop('o', 1.9), pop('at', 1.6), pop('ot', 1.9),
      ]),
      step('s2', '距離一樣，比時間', '第一種比法：距離相同，都跑一百公尺。甲跑了十秒，乙卻要二十秒，所以用時間少的甲比較快。', 11.5, [
        mv('a', 600, 0.5, 5), mv('o', 600, 0.5, 10),
        show('aT10', 5.5, 0.4), show('oT20', 10.5, 0.4), show('cmp1', 10.8, 0.6),
      ], '同距離 → 時間少的快', C.blue),
      step('s3', '時間一樣，比距離', '第二種比法：時間相同，都跑十秒。甲已經跑了一百公尺，乙只跑了五十公尺，所以走得遠的甲比較快。', 11, [
        hide('cmp1', 0), hide('aT10', 0), hide('oT20', 0),
        mv('a', -600, 0.3, 0.8), mv('o', -600, 0.3, 0.8),
        mv('a', 600, 1.6, 5), mv('o', 300, 1.6, 5),
        show('aD', 6.8, 0.5), show('oD', 6.8, 0.5), show('cmp2', 8, 0.6),
      ], '同時間 → 走得遠的快', C.green),
      step('s4', '每 1 秒走多遠', '把兩種比法合起來，就是看「每一秒走多遠」。甲每秒十公尺，乙每秒五公尺，這個數字就叫做速率。', 8, [
        ...hideAll(['aD', 'oD', 'cmp2']), show('rateA', 0.6), show('rateO', 1.6), hl('a', 2.5), hl('o', 3.5),
      ], '速率 = 每 1 份時間走的距離', C.purple),
    ],
  });
}

/* ---------- 2. 速率公式 ---------- */
function e2(): GeometryProblem {
  const b = new B();
  b.line('nl', 100, 230, 700, 230, { color: C.dark, w: 4 })
    .line('t0', 100, 215, 100, 245, { color: C.dark })
    .line('t60', 400, 215, 400, 245, { color: C.dark })
    .line('t120', 700, 215, 700, 245, { color: C.dark })
    .label('l0', 100, 268, '0', {})
    .label('l60', 400, 268, '60 公尺', {})
    .label('l120', 700, 268, '120 公尺', {})
    .runner('h', 100, 190, C.blue, '小禾')
    .label('m1', 250, 320, '第 1 分鐘：走 60 公尺', { color: C.blue, bg: '#eff6ff' })
    .label('m2', 550, 320, '第 2 分鐘：走 60 公尺', { color: C.green, bg: '#ecfdf5' })
    .label('big', 400, 130, '120 ÷ 2 = 60（公尺／分）', { size: 28, color: C.purple, bg: '#f5f3ff' })
    .rect('c1', 40, 150, 230, 150, { stroke: C.green, fill: '#ecfdf5' })
    .label('c1a', 155, 185, '求速率', { color: C.green, size: 22 })
    .label('c1b', 155, 228, '距離 ÷ 時間', { color: C.green, size: 22 })
    .label('c1c', 155, 270, '120 ÷ 2 = 60', { color: C.green, size: 18 })
    .rect('c2', 285, 150, 230, 150, { stroke: C.purple, fill: '#f5f3ff' })
    .label('c2a', 400, 185, '求距離', { color: C.purple, size: 22 })
    .label('c2b', 400, 228, '速率 × 時間', { color: C.purple, size: 22 })
    .label('c2c', 400, 270, '60 × 5 = 300', { color: C.purple, size: 18 })
    .rect('c3', 530, 150, 230, 150, { stroke: C.pink, fill: '#fdf2f8' })
    .label('c3a', 645, 185, '求時間', { color: C.pink, size: 22 })
    .label('c3b', 645, 228, '距離 ÷ 速率', { color: C.pink, size: 22 })
    .label('c3c', 645, 270, '480 ÷ 60 = 8', { color: C.pink, size: 18 });
  const hideAtStart = ['m1', 'm2', 'big'];
  b.els.forEach((e) => {
    if (hideAtStart.includes(e.id)) e.initialVisible = false;
  });
  const cardIds = (n: number) => [`c${n}`, `c${n}a`, `c${n}b`, `c${n}c`];

  return problem({
    id: 'e2-formula',
    title: '速率公式：距離、速率、時間',
    grade: 'elementary',
    topic: '三個公式',
    source: SRC,
    statement: '小禾 2 分鐘走了 120 公尺，速率固定。分速是多少？以這個速率走 5 分鐘有多遠？走 480 公尺要多久？',
    answer: '分速 60 公尺；5 分鐘走 300 公尺；480 公尺要 8 分鐘',
    keyTakeaway: '速率 = 距離 ÷ 時間；距離 = 速率 × 時間；時間 = 距離 ÷ 速率。答案別忘了寫單位。',
    formulaSteps: [
      { label: '求速率', expression: '120 ÷ 2', result: '60 公尺／分', color: C.green },
      { label: '求距離', expression: '60 × 5', result: '300 公尺', color: C.purple },
      { label: '求時間', expression: '480 ÷ 60', result: '8 分鐘', color: C.pink },
    ],
    b,
    steps: [
      step('s1', '先看圖', '小禾從起點出發，兩分鐘後走到了一百二十公尺的地方，而且每分鐘都走得一樣快。', 6, [
        ...showAll(['nl', 't0', 't60', 't120', 'l0', 'l60', 'l120'], 0, 0.2), pop('h', 1.6), pop('ht', 1.6),
      ]),
      step('s2', '一分鐘走多遠', '第一分鐘，小禾走了六十公尺。', 4.5, [mv('h', 300, 0.3, 3), show('m1', 3.3)], '1 分鐘 → 60 公尺', C.blue),
      step('s3', '再走一分鐘', '第二分鐘，又走了六十公尺。每一分鐘走得一樣遠，這就是速率固定。', 5, [mv('h', 300, 0.3, 3), show('m2', 3.3)], '2 分鐘 → 120 公尺', C.green),
      step('s4', '求速率', '一百二十除以二，等於六十。小禾的速率是每分鐘六十公尺，寫成六十公尺除以分。', 6, [
        ...hideAll(['m1', 'm2']), show('big', 0.6), hl('big', 1.2),
      ], '速率 = 距離 ÷ 時間', C.purple),
      step('s5', '三個公式', '同一件事可以變出三個公式：求速率、求距離，還有求時間。五分鐘走三百公尺；四百八十公尺要八分鐘。', 13, [
        ...hideAll(['nl', 't0', 't60', 't120', 'l0', 'l60', 'l120', 'h', 'ht', 'big']),
        ...cardIds(1).flatMap((i, k) => show(i, 0.8 + k * 0.15)),
        ...cardIds(2).flatMap((i, k) => show(i, 4 + k * 0.15)),
        ...cardIds(3).flatMap((i, k) => show(i, 8 + k * 0.15)),
      ], '距離 = 速率 × 時間', C.orange),
    ],
  });
}

/* ---------- 3. 秒速→時速 ---------- */
function boxes(b: B, ids: string[], xs: number[], tops: string[], bots: string[], colors: string[]) {
  ids.forEach((id, i) => {
    b.rect(id, xs[i], 130, 200, 130, { stroke: colors[i], fill: '#ffffff' })
      .label(id + 'a', xs[i] + 100, 165, tops[i], { color: colors[i], size: 22 })
      .label(id + 'b', xs[i] + 100, 215, bots[i], { color: colors[i], size: 24 });
  });
}

function e3(): GeometryProblem {
  const b = new B();
  boxes(b, ['x1', 'x2', 'x3'], [50, 300, 550], ['1 秒', '1 分鐘', '1 小時'], ['15 公尺', '900 公尺', '54000 公尺'], [C.blue, C.green, C.purple]);
  b.line('ar1', 252, 195, 298, 195, { color: C.pink, w: 5, arrow: true })
    .line('ar2', 502, 195, 548, 195, { color: C.pink, w: 5, arrow: true })
    .label('k1', 275, 165, '× 60', { color: C.pink, size: 18 })
    .label('k2', 525, 165, '× 60', { color: C.pink, size: 18 })
    .label('q', 400, 95, '秒速 15 公尺，換成時速是多少？', { size: 24, bg: '#eff6ff', color: C.blue })
    .label('km', 400, 310, '54000 ÷ 1000 = 54 公里', { size: 26, color: C.purple, bg: '#f5f3ff' })
    .label('ans', 400, 360, '時速 54 公里', { size: 28, color: C.red });
  b.els.forEach((e) => {
    if (['km', 'ans'].includes(e.id)) e.initialVisible = false;
  });
  const g = (n: number) => [`x${n}`, `x${n}a`, `x${n}b`];
  return problem({
    id: 'e3-sec-to-hour',
    title: '秒速換成時速',
    grade: 'elementary',
    topic: '單位換算',
    source: SRC,
    statement: '一輛腳踏車秒速 15 公尺，換成時速是多少公里？',
    answer: '時速 54 公里',
    keyTakeaway: '時、分、秒之間是 60 倍；公尺換公里要除以 1000。',
    formulaSteps: [
      { label: '秒速→分速', expression: '15 × 60', result: '900 公尺／分', color: C.green },
      { label: '分速→時速', expression: '900 × 60', result: '54000 公尺／時', color: C.purple },
      { label: '公尺→公里', expression: '54000 ÷ 1000', result: '54 公里／時', color: C.red },
    ],
    b,
    steps: [
      step('s1', '1 秒走 15 公尺', '腳踏車每一秒走十五公尺。要換成時速，就是想一小時會走多遠。', 6, [show('q', 0), ...g(1).map((i, k) => show(i, 1 + k * 0.2))]),
      step('s2', '乘 60 變分速', '一分鐘有六十秒，所以十五乘六十，每分鐘走九百公尺。', 6, [show('ar1', 0.3, 0.8, 'draw'), show('k1', 0.5), ...g(2).map((i, k) => show(i, 1.5 + k * 0.2)), hl('x2b', 3)], '15 × 60 = 900', C.green),
      step('s3', '再乘 60 變時速', '一小時有六十分鐘，九百再乘六十，等於五萬四千公尺。', 6, [show('ar2', 0.3, 0.8, 'draw'), show('k2', 0.5), ...g(3).map((i, k) => show(i, 1.5 + k * 0.2)), hl('x3b', 3)], '900 × 60 = 54000', C.purple),
      step('s4', '換成公里', '時速通常用公里表示。五萬四千公尺除以一千，就是五十四公里。所以時速是五十四公里。', 8, [show('km', 0.5), pop('ans', 3), hl('ans', 3.4)], '1 公里 = 1000 公尺', C.red),
    ],
  });
}

/* ---------- 4. 時速→秒速 ---------- */
function e4(): GeometryProblem {
  const b = new B();
  const xs = [30, 225, 420, 615];
  const tops = ['時速', '先換距離', '分速', '秒速'];
  const bots = ['72 公里', '72000 公尺', '1200 公尺', '20 公尺'];
  const cols = [C.blue, C.gray, C.green, C.pink];
  ids4().forEach((id, i) => {
    b.rect(id, xs[i], 140, 160, 120, { stroke: cols[i], fill: '#fff' })
      .label(id + 'a', xs[i] + 80, 172, tops[i], { color: cols[i], size: 19 })
      .label(id + 'b', xs[i] + 80, 220, bots[i], { color: cols[i], size: 21 });
  });
  b.label('q', 400, 95, '時速 72 公里，換成秒速是多少公尺？', { size: 24, color: C.blue, bg: '#eff6ff' })
    .line('r1', 192, 200, 222, 200, { color: C.pink, w: 5, arrow: true })
    .line('r2', 387, 200, 417, 200, { color: C.pink, w: 5, arrow: true })
    .line('r3', 582, 200, 612, 200, { color: C.pink, w: 5, arrow: true })
    .label('d1', 207, 170, '×1000', { color: C.pink, size: 14 })
    .label('d2', 402, 170, '÷60', { color: C.pink, size: 14 })
    .label('d3', 597, 170, '÷60', { color: C.pink, size: 14 })
    .label('note', 400, 310, '換成公尺：72 × 1000 = 72000；每小時 = 60 × 60 = 3600 秒', { size: 18, color: C.gray })
    .label('ans', 400, 365, '秒速 20 公尺', { size: 30, color: C.red });
  b.els.forEach((e) => {
    if (['ans', 'note'].includes(e.id)) e.initialVisible = false;
  });
  const g = (n: number) => [`y${n}`, `y${n}a`, `y${n}b`];
  return problem({
    id: 'e4-hour-to-sec',
    title: '時速換成秒速',
    grade: 'elementary',
    topic: '單位換算',
    source: SRC,
    statement: '一輛汽車時速 72 公里，換成秒速是多少公尺？',
    answer: '秒速 20 公尺',
    keyTakeaway: '先把距離換成公尺，再把「每小時」往下除以 60、再除以 60。',
    formulaSteps: [
      { label: '換距離', expression: '72 公里 = 72 × 1000', result: '72000 公尺／時', color: C.gray },
      { label: '時速→分速', expression: '72000 ÷ 60', result: '1200 公尺／分', color: C.green },
      { label: '分速→秒速', expression: '1200 ÷ 60', result: '20 公尺／秒', color: C.pink },
    ],
    b,
    steps: [
      step('s1', '時速 72 公里', '汽車每小時走七十二公里。我們想知道，它每一秒走多少公尺。', 5.5, [show('q', 0), ...g(1).map((i, k) => show(i, 1 + k * 0.2))]),
      step('s2', '先換成公尺', '七十二公里等於七萬兩千公尺，所以是每小時七萬兩千公尺。', 6, [show('r1', 0.3, 0.7, 'draw'), show('d1', 0.5), ...g(2).map((i, k) => show(i, 1.4 + k * 0.2)), show('note', 3)], '1 公里 = 1000 公尺', C.gray),
      step('s3', '除以 60 變分速', '一小時有六十分鐘，七萬兩千除以六十，每分鐘走一千兩百公尺。', 6, [show('r2', 0.3, 0.7, 'draw'), show('d2', 0.5), ...g(3).map((i, k) => show(i, 1.4 + k * 0.2))], '72000 ÷ 60 = 1200', C.green),
      step('s4', '再除以 60 變秒速', '一分鐘有六十秒，一千兩百再除以六十，每秒二十公尺。時速七十二公里，就是秒速二十公尺。', 8, [show('r3', 0.3, 0.7, 'draw'), show('d3', 0.5), ...g(4).map((i, k) => show(i, 1.4 + k * 0.2)), pop('ans', 3.4), hl('y4b', 3.4)], '1200 ÷ 60 = 20', C.pink),
    ],
  });
}
function ids4() {
  return ['y1', 'y2', 'y3', 'y4'];
}

/* ---------- 5. 單位不同怎麼比 ---------- */
function e5(): GeometryProblem {
  const b = new B();
  b.runner('bro', 120, 130, C.blue, '哥哥')
    .runner('sis', 120, 250, C.pink, '妹妹')
    .label('bro1', 330, 130, '分速 240 公尺', { size: 24, color: C.blue, bg: '#eff6ff' })
    .label('sis1', 330, 250, '秒速 5 公尺', { size: 24, color: C.pink, bg: '#fdf2f8' })
    .label('warn', 560, 190, '單位不同，不能直接比！', { size: 22, color: C.red, bg: '#fef2f2' })
    .label('conv', 600, 250, '5 × 60 = 300（公尺／分）', { size: 22, color: C.pink })
    .label('sis2', 330, 250, '分速 300 公尺', { size: 24, color: C.pink, bg: '#fdf2f8' })
    .line('bar1', 80, 175, 80 + 240 * 1.9, 175, { color: C.blue, w: 24 })
    .line('bar2', 80, 295, 80 + 300 * 1.9, 295, { color: C.pink, w: 24 })
    .label('bl1', 560, 175, '240', { color: C.blue, size: 20 })
    .label('bl2', 660, 295, '300', { color: C.pink, size: 20 })
    .label('win', 400, 345, '300 > 240，妹妹比較快！', { size: 28, color: C.green, bg: '#ecfdf5' });
  b.els.forEach((e) => {
    if (['warn', 'conv', 'sis2', 'bar1', 'bar2', 'bl1', 'bl2', 'win'].includes(e.id)) e.initialVisible = false;
  });
  return problem({
    id: 'e5-compare',
    title: '單位不同，誰跑得比較快？',
    grade: 'elementary',
    topic: '比較速率',
    source: SRC,
    statement: '哥哥分速 240 公尺，妹妹秒速 5 公尺，誰跑得比較快？',
    answer: '妹妹比較快（300 公尺／分 > 240 公尺／分）',
    keyTakeaway: '比較速率前，先把單位換成一樣的，再比大小。',
    formulaSteps: [
      { label: '統一單位', expression: '5 公尺／秒 × 60', result: '300 公尺／分', color: C.pink },
      { label: '比大小', expression: '300 與 240', result: '300 > 240', color: C.green },
    ],
    b,
    steps: [
      step('s1', '兩個速率', '哥哥每分鐘跑兩百四十公尺，妹妹每秒鐘跑五公尺。誰比較快呢？', 6, [pop('bro'), pop('brot'), pop('sis', 0.4), pop('sist', 0.4), show('bro1', 1.2), show('sis1', 1.6)]),
      step('s2', '單位不同', '哥哥用「分」，妹妹用「秒」，單位不一樣，不能直接比。', 5, [show('warn', 0.3), hl('warn', 0.8)], '先統一單位！', C.red),
      step('s3', '換成分速', '把妹妹換成分速。一分鐘有六十秒，五乘六十，等於三百公尺。', 6, [hide('sis1', 0, 0.3), hide('warn', 0.2), show('sis2', 0.6), show('conv', 1.2)], '5 × 60 = 300', C.pink),
      step('s4', '比大小', '現在單位一樣了，三百大於二百四，所以妹妹比較快。', 7, [draw('bar1', 0.3, 1.2), show('bl1', 1.4), draw('bar2', 1.8, 1.4), show('bl2', 3.2), pop('win', 3.8)], '300 > 240', C.green),
    ],
  });
}

/* ---------- 6. 平均速率 ---------- */
function e6(): GeometryProblem {
  const b = new B();
  b.line('rd', 100, 220, 700, 220, { color: C.dark, w: 5 })
    .dot('pA', 100, 220, 9, C.dark, 3)
    .dot('pB', 250, 220, 9, C.dark, 3)
    .dot('pC', 700, 220, 9, C.dark, 3)
    .label('nA', 100, 255, '甲地', {})
    .label('nB', 250, 255, '乙地', {})
    .label('nC', 700, 255, '丙地', {})
    .runner('car', 100, 180, C.red, '車')
    .label('leg1', 175, 300, '30 公里・1 小時', { color: C.blue, bg: '#eff6ff', size: 17 })
    .label('leg2', 475, 300, '90 公里・2 小時', { color: C.green, bg: '#ecfdf5', size: 17 })
    .label('tot', 400, 120, '總距離 30 + 90 = 120 公里；總時間 1 + 2 = 3 小時', { size: 20, color: C.dark, bg: '#f8fafc' })
    .label('avg', 400, 340, '120 ÷ 3 = 40（公里／時）', { size: 28, color: C.red, bg: '#fef2f2' })
    .label('wrong', 400, 150, '✗ (30 + 45) ÷ 2 = 37.5', { size: 24, color: C.red })
    .label('right', 400, 200, '✓ 總距離 ÷ 總時間 = 40', { size: 24, color: C.green });
  b.els.forEach((e) => {
    if (['leg1', 'leg2', 'tot', 'avg', 'wrong', 'right'].includes(e.id)) e.initialVisible = false;
  });
  return problem({
    id: 'e6-average',
    title: '平均速率：總距離 ÷ 總時間',
    grade: 'elementary',
    topic: '平均速率',
    source: SRC,
    statement: '汽車從甲地走 30 公里到乙地用 1 小時，再走 90 公里到丙地用 2 小時。全程平均時速是多少？',
    answer: '平均時速 40 公里',
    keyTakeaway: '平均速率 = 總距離 ÷ 總時間。不能把兩段速率直接相加除以 2。',
    formulaSteps: [
      { label: '總距離', expression: '30 + 90', result: '120 公里', color: C.blue },
      { label: '總時間', expression: '1 + 2', result: '3 小時', color: C.green },
      { label: '平均速率', expression: '120 ÷ 3', result: '40 公里／時', color: C.red },
    ],
    b,
    steps: [
      step('s1', '三個地點', '汽車從甲地出發，經過乙地，最後到丙地。', 5, [...showAll(['rd', 'pA', 'pB', 'pC', 'nA', 'nB', 'nC'], 0, 0.2), pop('car', 1.6), pop('cart', 1.6)]),
      step('s2', '第一段', '甲到乙三十公里，用了一小時。', 4.5, [mv('car', 150, 0.3, 2), show('leg1', 2.3)]),
      step('s3', '第二段', '乙到丙九十公里，用了兩小時，所以第二段花的時間比較長。', 6.5, [mv('car', 450, 0.3, 4), show('leg2', 4.3)]),
      step('s4', '總距離除以總時間', '全程一百二十公里，總共三小時，一百二十除以三，平均時速是四十公里。', 7, [show('tot', 0.4), pop('avg', 2.4), hl('avg', 2.6)], '平均速率 = 總距離 ÷ 總時間', C.red),
      step('s5', '常見陷阱', '注意！不能把三十和四十五直接平均，因為兩段花的時間不一樣長。這樣算出的三十七點五是錯的。', 8, [hide('tot', 0), hide('avg', 0), show('wrong', 0.6), show('right', 3.2), hl('right', 3.6)], '時間不同，不能直接平均', C.orange),
    ],
  });
}

export const elementaryA = [e1, e2, e3, e4, e5, e6].map((f) => f());
void mv1;
void flash;
