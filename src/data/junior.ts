import type { GeometryProblem } from '../types/geometry';
import { B, C, problem, step, show, showAll, draw, pop, hide, hideAll, hl, mv, mv1 } from './builder';

const SRC = '七年級・速率與應用';

/* ---------- J1. 3.6 的由來 ---------- */
function j1(): GeometryProblem {
  const b = new B();
  const xs = [40, 300, 560];
  const tops = ['秒速', '時速（公尺）', '時速（公里）'];
  const bots = ['1 公尺／秒', '3600 公尺／時', '3.6 公里／時'];
  const cols = [C.blue, C.green, C.purple];
  ['p1', 'p2', 'p3'].forEach((id, i) => {
    b.rect(id, xs[i], 130, 200, 110, { stroke: cols[i], fill: '#fff' })
      .label(id + 'a', xs[i] + 100, 162, tops[i], { color: cols[i], size: 18 })
      .label(id + 'b', xs[i] + 100, 205, bots[i], { color: cols[i], size: 21 });
  });
  b.label('q', 400, 90, '為什麼秒速 × 3.6 = 時速？', { size: 24, color: C.blue, bg: '#eff6ff' })
    .line('ar1', 244, 185, 296, 185, { color: C.pink, w: 5, arrow: true })
    .line('ar2', 504, 185, 556, 185, { color: C.pink, w: 5, arrow: true })
    .label('k1', 270, 160, '× 3600', { color: C.pink, size: 15 })
    .label('k2', 530, 160, '÷ 1000', { color: C.pink, size: 15 })
    .label('why', 400, 280, '3600 ÷ 1000 = 3.6', { size: 26, color: C.red, bg: '#fef2f2' })
    .label('e1', 200, 335, '秒速 20 公尺 → 20 × 3.6 = 72 公里／時', { size: 19, color: C.green, bg: '#ecfdf5' })
    .label('e2', 600, 335, '時速 54 公里 → 54 ÷ 3.6 = 15 公尺／秒', { size: 19, color: C.purple, bg: '#f5f3ff' });
  const g = (n: number) => [`p${n}`, `p${n}a`, `p${n}b`];
  return problem({
    id: 'j1-3point6',
    title: '3.6 的由來：公尺／秒 ↔ 公里／時',
    grade: 'junior_high',
    topic: '單位換算',
    source: SRC,
    statement: '為什麼「公尺／秒」換成「公里／時」要乘 3.6，反過來要除以 3.6？',
    answer: '1 公尺／秒 = 3.6 公里／時',
    keyTakeaway: '秒→時要乘 3600，公尺→公里要除以 1000，合起來乘 3600 ÷ 1000 = 3.6。',
    formulaSteps: [
      { label: '時間放大', expression: '1 小時 = 3600 秒，×3600', result: '3600 公尺／時', color: C.green },
      { label: '距離縮小', expression: '3600 公尺 ÷ 1000', result: '3.6 公里／時', color: C.purple },
      { label: '合併', expression: '3600 ÷ 1000', result: '3.6', color: C.red },
    ],
    b,
    steps: [
      step('s1', '從 1 公尺／秒開始', '假設一個人每秒走一公尺。我們來看看，他一小時走多遠。', 5.5, [show('q', 0), ...g(1).map((i, k) => show(i, 1 + k * 0.2))]),
      step('s2', '一小時有 3600 秒', '一小時有三千六百秒，所以每小時走三千六百公尺。', 6, [show('ar1', 0.3, 0.7, 'draw'), show('k1', 0.5), ...g(2).map((i, k) => show(i, 1.4 + k * 0.2))], '1 小時 = 60 × 60 = 3600 秒', C.green),
      step('s3', '公尺換公里', '三千六百公尺等於三點六公里。', 5.5, [show('ar2', 0.3, 0.7, 'draw'), show('k2', 0.5), ...g(3).map((i, k) => show(i, 1.4 + k * 0.2)), hl('p3b', 3)], '3600 ÷ 1000 = 3.6', C.purple),
      step('s4', '記住 3.6', '所以一公尺每秒，就是三點六公里每小時。秒速換時速乘三點六，時速換秒速除以三點六。', 9, [pop('why', 0.3), show('e1', 2.5), show('e2', 4.5)], '公尺／秒 × 3.6 = 公里／時', C.red),
    ],
  });
}

/* ---------- J2. 去回平均速率 ---------- */
function j2(): GeometryProblem {
  const b = new B();
  b.line('rd', 150, 230, 650, 230, { color: C.dark, w: 5 })
    .dot('pA', 150, 230, 9, C.dark, 3)
    .dot('pB', 650, 230, 9, C.dark, 3)
    .label('nA', 150, 265, 'A 地', {})
    .label('nB', 650, 265, 'B 地（相距 120 公里）', {})
    .runner('car', 150, 190, C.red, '車')
    .label('go', 400, 150, '去程 時速 60 公里 → 2 小時', { color: C.blue, bg: '#eff6ff', size: 19 })
    .label('back', 400, 150, '回程 時速 40 公里 → 3 小時', { color: C.green, bg: '#ecfdf5', size: 19 })
    .label('wrong', 400, 300, '✗ (60 + 40) ÷ 2 = 50', { size: 24, color: C.red })
    .label('tot', 400, 300, '總距離 240 公里；總時間 2 + 3 = 5 小時', { size: 21, color: C.dark, bg: '#f8fafc' })
    .label('avg', 400, 345, '240 ÷ 5 = 48（公里／時）', { size: 28, color: C.red, bg: '#fef2f2' })
    .label('alg', 400, 392, '設單程 d：2d ÷ (d/60 + d/40) = 2d ÷ (5d/120) = 48', { size: 17, color: C.purple });
  return problem({
    id: 'j2-round-trip',
    title: '去程回程：為什麼不是 50？',
    grade: 'junior_high',
    topic: '平均速率',
    source: SRC,
    statement: 'A、B 兩地同一條路，去程時速 60 公里、回程時速 40 公里。來回的平均時速是多少？',
    answer: '平均時速 48 公里（不是 50）',
    keyTakeaway: '距離相同、速率不同時，走慢的那段花的時間比較多，平均速率要用 總距離 ÷ 總時間。',
    formulaSteps: [
      { label: '去程時間', expression: '120 ÷ 60', result: '2 小時', color: C.blue },
      { label: '回程時間', expression: '120 ÷ 40', result: '3 小時', color: C.green },
      { label: '平均速率', expression: '(120 + 120) ÷ (2 + 3)', result: '48 公里／時', color: C.red },
    ],
    b,
    steps: [
      step('s1', '來回同一條路', 'A、B 兩地相距一百二十公里，一輛車去程和回程走同一條路。', 5, [...showAll(['rd', 'pA', 'pB', 'nA', 'nB'], 0, 0.2), pop('car', 1.4), pop('cart', 1.4)]),
      step('s2', '去程', '去程時速六十，一百二十公里要走兩小時。', 5, [mv('car', 500, 0.3, 3), show('go', 0.3)]),
      step('s3', '回程', '回程時速四十，同樣一百二十公里，要走三小時。慢的時候，花的時間比較長。', 6.5, [hide('go', 0), mv('car', -500, 0.3, 4.5), show('back', 0.3)]),
      step('s4', '直覺的錯誤', '很多人會把六十和四十加起來除以二，得到五十。但這樣是錯的。', 5.5, [hide('back', 0), show('wrong', 0.5), hl('wrong', 1)], '時間不同，速率不能直接平均', C.red),
      step('s5', '總距離 ÷ 總時間', '正確做法：來回總共兩百四十公里，花了五小時，平均時速是四十八公里。設單程為 d，d 會約分掉，所以不管距離多長，答案都是四十八。', 11, [hide('wrong', 0), show('tot', 0.4), pop('avg', 2.4), hl('avg', 2.7), show('alg', 5)], '平均速率 = 總距離 ÷ 總時間', C.red),
    ],
  });
}

/* ---------- J3. 火車過橋 ---------- */
function j3(): GeometryProblem {
  const b = new B();
  b.rect('water', 100, 250, 600, 80, { fill: '#bae6fd', stroke: '#38bdf8', op: 0.7, rx: 4, z: 0 })
    .rect('bridge', 150, 228, 500, 22, { fill: '#94a3b8', stroke: C.dark, op: 1, rx: 3, z: 2 })
    .rect('train', 50, 192, 100, 36, { fill: C.red, stroke: '#7f1d1d', op: 1, rx: 8, z: 5 })
    .label('trainT', 100, 210, '火車 200 公尺', { color: '#fff', size: 13, z: 6 })
    .label('bl', 400, 300, '橋長 1000 公尺', { size: 20, color: C.dark })
    .line('bm1', 150, 345, 650, 345, { color: C.blue, w: 4 })
    .label('bm1T', 400, 370, '橋長 1000 公尺', { size: 15, color: C.blue })
    .label('f1', 150, 150, '▼ 車頭上橋', { size: 18, color: C.green, bg: '#ecfdf5' })
    .label('f2', 650, 150, '▼ 車尾離橋', { size: 18, color: C.green, bg: '#ecfdf5' })
    .label('sum', 400, 105, '車頭走到橋尾，還要再走一個車長，車尾才離開橋', { size: 17, bg: '#f8fafc' })
    .label('d', 400, 135, '總共走 1000 + 200 = 1200 公尺', { size: 24, color: C.red, bg: '#fef2f2' })
    .label('v', 400, 300, '時速 72 公里 = 20 公尺／秒', { size: 22, color: C.purple, bg: '#f5f3ff' })
    .label('fin', 400, 340, '1200 ÷ 20 = 60 秒', { size: 30, color: C.red, bg: '#fef2f2' });
  return problem({
    id: 'j3-train-bridge',
    title: '火車過橋：車長要算進去',
    grade: 'junior_high',
    topic: '行程應用',
    source: SRC,
    statement: '一列火車長 200 公尺，時速 72 公里，通過一座長 1000 公尺的橋，從車頭上橋到車尾離橋要幾秒？',
    answer: '60 秒',
    keyTakeaway: '火車過橋的行駛距離 = 橋長 + 車長；先把時速換成公尺／秒再算時間。',
    formulaSteps: [
      { label: '行駛距離', expression: '1000 + 200', result: '1200 公尺', color: C.blue },
      { label: '換單位', expression: '72 ÷ 3.6', result: '20 公尺／秒', color: C.purple },
      { label: '時間', expression: '1200 ÷ 20', result: '60 秒', color: C.red },
    ],
    b,
    steps: [
      step('s1', '火車和橋', '一列長兩百公尺的火車，要通過一座一千公尺長的橋。', 5, [show('water', 0, 0.6), show('bridge', 0.3, 0.8, 'draw'), show('bl', 1.2), pop('train', 1.6), pop('trainT', 1.6)]),
      step('s2', '車頭上橋到車尾離橋', '火車從車頭上橋開始計時，一直到車尾完全離開橋才算通過。', 8.5, [show('f1', 0.3), mv1('train', 600, 1, 6), mv1('trainT', 600, 1, 6), show('f2', 6.8)]),
      step('s3', '走了多遠？', '看，車頭要先走完橋長一千公尺，車尾才剛要離橋，還要再走一個車長兩百公尺。所以總共走了一千兩百公尺。', 8, [hide('bl', 0), hide('f1', 0), hide('f2', 0), show('d', 0.5), hl('d', 0.8), draw('bm1', 1.5, 1), show('bm1T', 2.3)], '距離 = 橋長 + 車長', C.blue),
      step('s4', '算出時間', '時速七十二公里，除以三點六，是每秒二十公尺。一千兩百公尺除以二十，要六十秒。', 9, [hide('d', 0), hide('bm1', 0), hide('bm1T', 0), show('v', 0.4), pop('fin', 3), hl('fin', 3.3)], '時間 = 距離 ÷ 速率', C.red),
    ],
  });
}

/* ---------- J4. 順流逆流 ---------- */
function j4(): GeometryProblem {
  const b = new B();
  b.rect('river', 60, 120, 680, 190, { fill: '#bae6fd', stroke: '#38bdf8', op: 0.55, rx: 6, z: 0 })
    .label('cur', 400, 100, '水流方向 →', { size: 20, color: C.blue })
    .runner('b1', 100, 170, C.orange, '船')
    .runner('b2', 700, 260, C.purple, '船')
    .label('v1', 300, 140, '順流速 = 船速 x + 水速 y = 18', { size: 17, color: C.orange, bg: '#fff7ed' })
    .label('v2', 500, 295, '逆流速 = 船速 x − 水速 y = 12', { size: 17, color: C.purple, bg: '#f5f3ff' })
    .label('s1', 400, 160, '(x + y) + (x − y) = 18 + 12', { size: 22, color: C.dark })
    .label('s2', 400, 205, '2x = 30 → 船速 x = 15 公里／時', { size: 24, color: C.green })
    .label('s3', 400, 255, '2y = 18 − 12 = 6 → 水速 y = 3 公里／時', { size: 24, color: C.red })
    .label('ap1', 400, 160, '兩港相距 36 公里', { size: 22, color: C.dark, bg: '#f8fafc' })
    .label('ap2', 400, 210, '順流：36 ÷ 18 = 2 小時', { size: 24, color: C.orange })
    .label('ap3', 400, 255, '逆流：36 ÷ 12 = 3 小時', { size: 24, color: C.purple });
  return problem({
    id: 'j4-stream',
    title: '順流與逆流：船速和水速',
    grade: 'junior_high',
    topic: '二元一次式',
    source: SRC,
    statement: '一艘船順流時速 18 公里、逆流時速 12 公里。靜水中船速與水流速度各是多少？兩港相距 36 公里，順流、逆流各要幾小時？',
    answer: '船速 15、水速 3；順流 2 時、逆流 3 時',
    keyTakeaway: '順流速 = 船速 + 水速；逆流速 = 船速 − 水速。相加得兩倍船速，相減得兩倍水速。',
    formulaSteps: [
      { label: '船速', expression: '(18 + 12) ÷ 2', result: '15 公里／時', color: C.green },
      { label: '水速', expression: '(18 − 12) ÷ 2', result: '3 公里／時', color: C.red },
      { label: '36 公里', expression: '36÷18、36÷12', result: '順 2 小時、逆 3 小時', color: C.purple },
    ],
    b,
    steps: [
      step('s1', '河水會流動', '河水本身在流動。船順著水流走，會被水推著跑；逆著水流，就會被水拖慢。', 6, [show('river', 0, 0.6), show('cur', 0.6), pop('b1', 1.6), pop('b1t', 1.6)]),
      step('s2', '順流', '順流時，船的速度加上水的速度，每小時十八公里。', 5, [mv('b1', 540, 0.3, 3), show('v1', 0.3)], '順流速 = 船速 + 水速', C.orange),
      step('s3', '逆流', '逆流時，船速要扣掉水速，每小時只剩十二公里，所以走得比較慢。', 6, [pop('b2', 0.3), pop('b2t', 0.3), mv('b2', -360, 1, 3), show('v2', 0.8)], '逆流速 = 船速 − 水速', C.purple),
      step('s4', '解出船速和水速', '兩式相加，水速互相抵消，得到兩倍船速是三十，船速十五。兩式相減，得到兩倍水速是六，水速三。', 10, [...hideAll(['b1', 'b1t', 'b2', 'b2t', 'v1', 'v2', 'cur']), show('s1', 0.5), show('s2', 3), show('s3', 6)], '相加求船速，相減求水速', C.green),
      step('s5', '應用：36 公里', '如果兩港相距三十六公里，順流十八，兩小時到；逆流十二，要三小時。', 8, [...hideAll(['s1', 's2', 's3']), show('ap1', 0.6), show('ap2', 2.2), show('ap3', 4.2)], '時間 = 距離 ÷ 速率', C.red),
    ],
  });
}

/* ---------- J5. 先走一段再追（一元一次方程式） ---------- */
function j5(): GeometryProblem {
  const b = new B();
  b.line('l1', 100, 170, 730, 170, { w: 3, color: '#cbd5e1' })
    .line('l2', 100, 240, 730, 240, { w: 3, color: '#cbd5e1' })
    .runner('a', 100, 170, C.blue, '甲')
    .runner('o', 100, 240, C.pink, '乙')
    .label('ra', 220, 125, '甲 分速 60 公尺，先出發', { color: C.blue, bg: '#eff6ff', size: 17 })
    .label('ro', 560, 290, '乙 分速 80 公尺，10 分鐘後出發', { color: C.pink, bg: '#fdf2f8', size: 17 })
    .label('head', 400, 125, '甲先走 10 分鐘：60 × 10 = 600 公尺', { color: C.blue, bg: '#eff6ff', size: 20 })
    .label('eq1', 400, 300, '設乙出發 x 分鐘後追上甲', { size: 21, color: C.dark })
    .label('eq2', 400, 330, '乙走 80x；甲走 60(x + 10)', { size: 21, color: C.dark })
    .label('eq3', 400, 360, '80x = 60(x + 10) → 20x = 600 → x = 30', { size: 24, color: C.red, bg: '#fef2f2' })
    .label('meet', 700, 205, '追上！', { color: C.green, size: 22, bg: '#ecfdf5' })
    .label('far', 400, 388, '追上地點：80 × 30 = 2400 公尺', { size: 20, color: C.purple });
  return problem({
    id: 'j5-head-start',
    title: '先走一段再追：用一元一次方程式',
    grade: 'junior_high',
    topic: '一元一次方程式',
    source: SRC,
    statement: '甲分速 60 公尺先出發，10 分鐘後乙以分速 80 公尺從同一地點出發追趕。乙出發後幾分鐘追上甲？',
    answer: '乙出發 30 分鐘後追上，地點距離起點 2400 公尺',
    keyTakeaway: '追上時兩人走的距離一樣：列出 乙的距離 = 甲的距離（含先走的時間），解一元一次方程式。',
    formulaSteps: [
      { label: '甲先走', expression: '60 × 10', result: '600 公尺', color: C.blue },
      { label: '列方程式', expression: '80x = 60(x + 10)', result: 'x = 30', color: C.red },
      { label: '追上地點', expression: '80 × 30', result: '2400 公尺', color: C.purple },
    ],
    b,
    steps: [
      step('s1', '甲先出發', '甲每分鐘走六十公尺，先出發。乙比甲晚十分鐘才出發，但是跑得比較快。', 6, [...showAll(['l1', 'l2'], 0, 0.2), pop('a', 0.8), pop('at', 0.8), pop('o', 1), pop('ot', 1), show('ra', 1.8), show('ro', 2.2)]),
      step('s2', '先走十分鐘', '乙還沒出發，甲已經走了十分鐘，也就是領先六百公尺。', 4.5, [mv('a', 150, 0.3, 1.5), show('head', 1.6)], '領先 = 60 × 10 = 600 公尺', C.blue),
      step('s3', '乙出發追趕', '乙出發以後，兩人同時往前。乙每分鐘比甲快二十公尺，領先的距離慢慢被追回來。', 9, [hide('head', 0), mv('a', 450, 0.3, 4.5), mv('o', 600, 0.3, 4.5), show('meet', 4.8), hl('a', 4.9), hl('o', 4.9)], '追上時：兩人走的距離相同', C.green),
      step('s4', '列方程式', '設乙走了 x 分鐘追上。乙走八十 x，甲走的時間多十分鐘，是六十乘 x 加十。兩者相等，解出 x 等於三十。乙走了三十分鐘，距離是兩千四百公尺。', 13, [show('eq1', 0.4), show('eq2', 2.4), show('eq3', 5), show('far', 8.5)], '80x = 60(x + 10)', C.red),
    ],
  });
}

/* ---------- J6. 距離—時間圖 ---------- */
function j6(): GeometryProblem {
  const b = new B();
  const ox = 120;
  const oy = 330;
  const kx = 140;
  const ky = 240 / 420;
  const P = (t: number, d: number): [number, number] => [ox + kx * t, oy - ky * d];
  const [ax1, ay1] = P(4, 320);
  const [bx1, by1] = P(4, 180);
  const [mx, my] = P(3, 240);
  const [, by0] = P(0, 420);
  b.line('axX', ox, oy, 710, oy, { color: C.dark, w: 3, arrow: true })
    .line('axY', ox, oy, ox, 70, { color: C.dark, w: 3, arrow: true })
    .label('xl', 722, 330, '時間（分）', { size: 15, align: 'start' })
    .label('yl', 120, 55, '離甲地的距離（公尺）', { size: 15, align: 'start' })
    .label('t1', P(1, 0)[0], 352, '1', { size: 15 })
    .label('t2', P(2, 0)[0], 352, '2', { size: 15 })
    .label('t3', P(3, 0)[0], 352, '3', { size: 15 })
    .label('t4', P(4, 0)[0], 352, '4', { size: 15 })
    .label('d420', 92, by0, '420', { size: 15 })
    .label('d240', 92, my, '240', { size: 15, color: C.red })
    .line('sa', ox, oy, ax1, ay1, { color: C.blue, w: 5 })
    .line('so', ox, by0, bx1, by1, { color: C.pink, w: 5 })
    .label('na', 640, ay1 - 20, '甲：往上走', { color: C.blue, size: 17 })
    .label('no', 640, by1 + 24, '乙：往下走', { color: C.pink, size: 17 })
    .dot('mp', mx, my, 9, C.red, 8)
    .line('vg', mx, my, mx, oy, { color: C.red, w: 2.5, dashed: true })
    .line('hg', ox, my, mx, my, { color: C.red, w: 2.5, dashed: true })
    .label('mt', mx - 60, my - 70, '交點：相遇', { size: 18, color: C.red })
    .label('slope', 400, 372, '斜線越陡 = 速率越大（斜率 = 距離 ÷ 時間）', { size: 18, color: C.purple })
    .label('eq', 400, 372, '80x = 420 − 60x → 140x = 420 → x = 3', { size: 22, color: C.red, bg: '#fef2f2' });
  return problem({
    id: 'j6-st-graph',
    title: '距離—時間圖：斜率就是速率',
    grade: 'junior_high',
    topic: '函數圖形',
    source: SRC,
    statement: '甲、乙兩地相距 420 公尺。甲分速 80 公尺從甲地出發，乙分速 60 公尺從乙地出發，相向而行。用「距離—時間圖」看出相遇的時間與位置。',
    answer: '3 分鐘後相遇，距離甲地 240 公尺',
    keyTakeaway: '距離—時間圖中，直線的斜率就是速率；兩條線的交點就是相遇（或追上）的時刻與位置。',
    formulaSteps: [
      { label: '甲的函數', expression: 'y = 80x', result: '斜率 80', color: C.blue },
      { label: '乙的函數', expression: 'y = 420 − 60x', result: '斜率 −60', color: C.pink },
      { label: '交點', expression: '80x = 420 − 60x', result: 'x = 3，y = 240', color: C.red },
    ],
    b,
    steps: [
      step('s1', '畫座標軸', '橫軸是時間，縱軸是離甲地的距離。', 5, [...showAll(['axX', 'axY', 'xl', 'yl', 't1', 't2', 't3', 't4', 'd420'], 0, 0.2)]),
      step('s2', '甲的線', '甲從原點出發，每分鐘走八十公尺，所以是一條往右上方的直線，函數是 y 等於八十 x。', 6, [draw('sa', 0.3, 2), show('na', 2.4)], 'y = 80x', C.blue),
      step('s3', '乙的線', '乙從四百二十公尺的地方出發，朝甲地走，離甲地越來越近，所以是往右下方的直線，函數是 y 等於四百二十減六十 x。', 8, [draw('so', 0.3, 2), show('no', 2.4)], 'y = 420 − 60x', C.pink),
      step('s4', '交點就是相遇', '兩條線相交的點，就是兩人在同一個時間、同一個位置，也就是相遇。從圖上讀出：三分鐘，距離甲地兩百四十公尺。', 9, [pop('mp', 0.4), draw('vg', 1.2, 0.8), draw('hg', 1.2, 0.8), show('d240', 1.8), show('mt', 2)], '交點 = (3, 240)', C.red),
      step('s5', '斜率與方程式', '直線越陡，速率越大。如果列成方程式，八十 x 等於四百二十減六十 x，解出 x 等於三，和圖上的結果一樣。', 9, [show('slope', 0.4), hide('slope', 4.2), show('eq', 4.8), hl('eq', 5.1)], '斜率 = 速率', C.purple),
    ],
  });
}

export const juniorProblems = [j1, j2, j3, j4, j5, j6].map((f) => f());
