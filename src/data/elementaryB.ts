import type { GeometryProblem } from '../types/geometry';
import { B, C, problem, step, show, showAll, draw, pop, hide, hideAll, hl, mv, flash } from './builder';

const SRC = '六年級・南一第七單元';

/* ---------- 7. 上山下山 ---------- */
function e7(): GeometryProblem {
  const b = new B();
  b.polygon('mt', [[120, 320], [400, 130], [680, 320]], '#bbf7d0', C.green, 0.6)
    .runner('hk', 120, 320, C.orange, '小明')
    .label('up', 230, 205, '上山 1.5 小時', { color: C.orange, bg: '#fff7ed' })
    .label('dn', 580, 205, '下山 0.5 小時', { color: C.purple, bg: '#f5f3ff' })
    .label('ln', 400, 355, '山路長 3 公里（上山 3 公里 + 下山 3 公里）', { size: 19, color: C.dark })
    .label('tot', 400, 100, '總距離 3 + 3 = 6 公里；總時間 1.5 + 0.5 = 2 小時', { size: 19, bg: '#f8fafc' })
    .label('avg', 400, 392, '6 ÷ 2 = 3（公里／時）', { size: 28, color: C.red, bg: '#fef2f2' });
  return problem({
    id: 'e7-mountain',
    title: '上山、下山的平均速率',
    grade: 'elementary',
    topic: '平均速率',
    source: SRC,
    statement: '山路長 3 公里。小明上山走 1.5 小時，原路下山走 0.5 小時，整趟平均時速是多少？',
    answer: '平均時速 3 公里',
    keyTakeaway: '上山、下山是兩段路，總距離要把山路長度算兩次。',
    formulaSteps: [
      { label: '總距離', expression: '3 + 3', result: '6 公里', color: C.blue },
      { label: '總時間', expression: '1.5 + 0.5', result: '2 小時', color: C.green },
      { label: '平均速率', expression: '6 ÷ 2', result: '3 公里／時', color: C.red },
    ],
    b,
    steps: [
      step('s1', '山路 3 公里', '這座山的山路長三公里。小明站在山腳，準備上山再下山。', 5, [show('mt', 0, 1, 'draw'), pop('hk', 1.2), pop('hkt', 1.2), show('ln', 2)]),
      step('s2', '上山', '上山走了一個半小時，走完三公里。', 6, [mv('hk', 280, 0.3, 4.5, -190), show('up', 4)], '距離 3 公里・時間 1.5 小時', C.orange),
      step('s3', '下山', '原路下山，只花半個小時。', 3.5, [mv('hk', 280, 0.3, 1.5, 190), show('dn', 1.8)], '距離 3 公里・時間 0.5 小時', C.purple),
      step('s4', '整趟平均', '整趟路要把上山和下山都算進去：總距離六公里，總時間兩小時，平均時速是三公里。', 8, [show('tot', 0.4), pop('avg', 3), hl('avg', 3.3)], '平均速率 = 總距離 ÷ 總時間', C.red),
    ],
  });
}

/* ---------- 8. 同地同向 ---------- */
function e8(): GeometryProblem {
  const b = new B();
  b.line('sl', 100, 140, 100, 280, { color: C.dark, w: 4 })
    .line('l1', 100, 170, 720, 170, { w: 3, color: '#cbd5e1' })
    .line('l2', 100, 240, 720, 240, { w: 3, color: '#cbd5e1' })
    .label('st', 100, 120, '同一個起點', { size: 16 })
    .runner('a', 100, 170, C.blue, '甲')
    .runner('o', 100, 240, C.pink, '乙')
    .label('ra', 600, 140, '甲 分速 80 公尺', { color: C.blue, bg: '#eff6ff', size: 17 })
    .label('ro', 600, 275, '乙 分速 60 公尺', { color: C.pink, bg: '#fdf2f8', size: 17 })
    .label('g1', 400, 335, '1 分鐘後：相距 20 公尺', { size: 22, color: C.green })
    .label('g2', 400, 335, '2 分鐘後：相距 40 公尺', { size: 22, color: C.green })
    .label('g3', 400, 335, '3 分鐘後：相距 60 公尺', { size: 22, color: C.green })
    .line('gap', 550, 300, 700, 300, { color: C.red, w: 4 })
    .label('gapT', 625, 322, '相距 60 公尺', { color: C.red, size: 18 })
    .label('fin', 400, 385, '(80 − 60) × 3 = 60 公尺', { size: 28, color: C.red, bg: '#fef2f2' });
  return problem({
    id: 'e8-same-dir',
    title: '同地同向：用速率差',
    grade: 'elementary',
    topic: '速率差',
    source: SRC,
    statement: '甲、乙兩人從同一地點、同一方向同時出發。甲分速 80 公尺，乙分速 60 公尺，3 分鐘後相距多遠？',
    answer: '相距 60 公尺',
    keyTakeaway: '同方向走，兩人的距離每分鐘拉開「速率差」：相距 = 速率差 × 時間。',
    formulaSteps: [
      { label: '速率差', expression: '80 − 60', result: '20 公尺／分', color: C.blue },
      { label: '3 分鐘相距', expression: '20 × 3', result: '60 公尺', color: C.red },
    ],
    b,
    steps: [
      step('s1', '同時出發', '甲、乙兩人從同一條起跑線，朝同一個方向同時出發。甲每分鐘八十公尺，乙每分鐘六十公尺。', 6, [...showAll(['sl', 'l1', 'l2', 'st'], 0, 0.2), pop('a', 1.2), pop('at', 1.2), pop('o', 1.5), pop('ot', 1.5), show('ra', 2.2), show('ro', 2.5)]),
      step('s2', '跑 3 分鐘', '每過一分鐘，甲就比乙多跑二十公尺，兩人的距離一點一點拉開。', 8, [
        mv('a', 200, 0.3, 2), mv('o', 150, 0.3, 2),
        mv('a', 200, 2.3, 2), mv('o', 150, 2.3, 2),
        mv('a', 200, 4.3, 2), mv('o', 150, 4.3, 2),
        flash('g1', 2.0, 1.9), flash('g2', 4.0, 1.9), show('g3', 6.1),
      ], '每分鐘拉開 80 − 60 = 20 公尺', C.green),
      step('s3', '相距距離', '三分鐘後，兩人相距六十公尺。相距距離等於速率差乘以時間。', 6.5, [hide('g3', 0), draw('gap', 0.4, 0.8), show('gapT', 1), pop('fin', 2.2), hl('fin', 2.5)], '相距 = 速率差 × 時間', C.red),
    ],
  });
}

/* ---------- 9. 同地反向 ---------- */
function e9(): GeometryProblem {
  const b = new B();
  const k = 1.4;
  b.line('lane', 40, 220, 760, 220, { w: 3, color: '#cbd5e1' })
    .dot('o0', 400, 220, 6, C.dark, 3)
    .label('st', 400, 262, '同一個起點', { size: 16 })
    .runner('a', 400, 190, C.blue, '甲')
    .runner('o', 400, 190, C.pink, '乙')
    .label('ra', 200, 130, '← 甲 分速 80 公尺', { color: C.blue, bg: '#eff6ff', size: 17 })
    .label('ro', 600, 130, '乙 分速 60 公尺 →', { color: C.pink, bg: '#fdf2f8', size: 17 })
    .label('g1', 400, 330, '1 分鐘後：相距 140 公尺', { size: 22, color: C.green })
    .label('g2', 400, 330, '2 分鐘後：相距 280 公尺', { size: 22, color: C.green })
    .label('g3', 400, 330, '3 分鐘後：相距 420 公尺', { size: 22, color: C.green })
    .line('gl', 400, 290, 400 - 80 * 3 * k, 290, { color: C.red, w: 4, arrow: true })
    .line('gr', 400, 290, 400 + 60 * 3 * k, 290, { color: C.red, w: 4, arrow: true })
    .label('fin', 400, 385, '(80 + 60) × 3 = 420 公尺', { size: 28, color: C.red, bg: '#fef2f2' });
  const acts = [0, 1, 2].flatMap((i) => [mv('a', -80 * k, 0.3 + 2 * i, 2), mv('o', 60 * k, 0.3 + 2 * i, 2)]);
  return problem({
    id: 'e9-opposite',
    title: '同地反向：用速率和',
    grade: 'elementary',
    topic: '速率和',
    source: SRC,
    statement: '甲、乙兩人從同一地點同時出發，往相反方向走。甲分速 80 公尺，乙分速 60 公尺，3 分鐘後相距多遠？',
    answer: '相距 420 公尺',
    keyTakeaway: '反方向走，兩人每分鐘一起拉開「速率和」：相距 = 速率和 × 時間。',
    formulaSteps: [
      { label: '速率和', expression: '80 + 60', result: '140 公尺／分', color: C.blue },
      { label: '3 分鐘相距', expression: '140 × 3', result: '420 公尺', color: C.red },
    ],
    b,
    steps: [
      step('s1', '背對背出發', '甲往左、乙往右，兩人從同一點同時出發。', 5, [...showAll(['lane', 'o0', 'st'], 0, 0.2), pop('a', 1), pop('at', 1), pop('o', 1), pop('ot', 1), show('ra', 1.8), show('ro', 2.1)]),
      step('s2', '兩人一起走遠', '每一分鐘，甲走了八十，乙走了六十，兩人的距離一次多了一百四十公尺。', 8, [...acts, flash('g1', 2.0, 1.9), flash('g2', 4.0, 1.9), show('g3', 6.1)], '每分鐘拉開 80 + 60 = 140 公尺', C.green),
      step('s3', '相距距離', '三分鐘後，相距四百二十公尺。反方向走，要把兩個速率加起來。', 6.5, [hide('g3', 0), draw('gl', 0.4, 0.9), draw('gr', 0.4, 0.9), pop('fin', 1.6), hl('fin', 1.9)], '相距 = 速率和 × 時間', C.red),
    ],
  });
}

/* ---------- 10. 異地相向 ---------- */
function e10(): GeometryProblem {
  const b = new B();
  const k = 640 / 420;
  const a1 = 80 * k;
  const o1 = 60 * k;
  b.line('lane', 80, 220, 720, 220, { w: 3, color: '#cbd5e1' })
    .runner('a', 80, 190, C.blue, '甲')
    .runner('o', 720, 190, C.pink, '乙')
    .label('na', 80, 262, '甲地', {})
    .label('no', 720, 262, '乙地', {})
    .label('ra', 200, 130, '甲 分速 80 公尺 →', { color: C.blue, bg: '#eff6ff', size: 17 })
    .label('ro', 600, 130, '← 乙 分速 60 公尺', { color: C.pink, bg: '#fdf2f8', size: 17 })
    .label('dist', 400, 296, '原本相距 420 公尺', { size: 20 })
    .line('dl', 80, 280, 720, 280, { color: C.gray, w: 3, dashed: true })
    .label('g1', 400, 335, '1 分鐘後：還剩 280 公尺', { size: 22, color: C.green })
    .label('g2', 400, 335, '2 分鐘後：還剩 140 公尺', { size: 22, color: C.green })
    .label('g3', 400, 335, '3 分鐘後：相遇！', { size: 22, color: C.green })
    .label('fin', 400, 385, '420 ÷ (80 + 60) = 3 分鐘', { size: 28, color: C.red, bg: '#fef2f2' });
  const acts = [0, 1, 2].flatMap((i) => [mv('a', a1, 0.3 + 2 * i, 2), mv('o', -o1, 0.3 + 2 * i, 2)]);
  return problem({
    id: 'e10-meet',
    title: '異地相向：相遇時間',
    grade: 'elementary',
    topic: '速率和',
    source: SRC,
    statement: '甲、乙兩地相距 420 公尺。甲分速 80 公尺、乙分速 60 公尺，兩人同時從兩地出發，相向而行，幾分鐘後相遇？',
    answer: '3 分鐘後相遇',
    keyTakeaway: '面對面走，距離每分鐘縮短「速率和」：相遇時間 = 原本距離 ÷ 速率和。',
    formulaSteps: [
      { label: '速率和', expression: '80 + 60', result: '140 公尺／分', color: C.blue },
      { label: '相遇時間', expression: '420 ÷ 140', result: '3 分鐘', color: C.red },
    ],
    b,
    steps: [
      step('s1', '兩地出發', '甲在左邊，乙在右邊，兩地相距四百二十公尺。兩人同時出發，朝對方走去。', 6, [...showAll(['lane', 'na', 'no', 'dl', 'dist'], 0, 0.2), pop('a', 1.2), pop('at', 1.2), pop('o', 1.4), pop('ot', 1.4), show('ra', 2.2), show('ro', 2.5)]),
      step('s2', '距離越來越近', '甲每分鐘走八十，乙每分鐘走六十，兩人的距離每分鐘縮短一百四十公尺。', 8, [...acts, flash('g1', 2.0, 1.9), flash('g2', 4.0, 1.9), show('g3', 6.1), hl('a', 6.2), hl('o', 6.2)], '每分鐘縮短 80 + 60 = 140 公尺', C.green),
      step('s3', '相遇時間', '把原本的距離四百二十，除以速率和一百四十，三分鐘後兩人相遇。', 6, [pop('fin', 0.5), hl('fin', 0.8)], '相遇時間 = 距離 ÷ 速率和', C.red),
    ],
  });
}

/* ---------- 11. 追趕 ---------- */
function e11(): GeometryProblem {
  const b = new B();
  const k = 1.5;
  b.line('l1', 100, 180, 730, 180, { w: 3, color: '#cbd5e1' })
    .line('l2', 100, 250, 730, 250, { w: 3, color: '#cbd5e1' })
    .runner('a', 100, 180, C.blue, '甲')
    .runner('o', 100 + 100 * k, 250, C.pink, '乙')
    .label('ra', 200, 130, '甲 分速 80 公尺（在後面）', { color: C.blue, bg: '#eff6ff', size: 17 })
    .label('ro', 560, 300, '乙 分速 60 公尺（在前面）', { color: C.pink, bg: '#fdf2f8', size: 17 })
    .line('gap0', 100, 215, 250, 215, { color: C.red, w: 4 })
    .label('gap0T', 175, 215, '100 公尺', { size: 16, color: C.red, bg: '#ffffff' })
    .label('g1', 400, 345, '1 分鐘後：差距縮小到 80 公尺', { size: 21, color: C.green })
    .label('g2', 400, 345, '2 分鐘後：剩 60 公尺', { size: 21, color: C.green })
    .label('g3', 400, 345, '3 分鐘後：剩 40 公尺', { size: 21, color: C.green })
    .label('g4', 400, 345, '4 分鐘後：剩 20 公尺', { size: 21, color: C.green })
    .label('g5', 400, 345, '5 分鐘後：追上了！', { size: 21, color: C.green })
    .label('fin', 400, 392, '100 ÷ (80 − 60) = 5 分鐘', { size: 28, color: C.red, bg: '#fef2f2' });
  const seg = 1.5;
  const acts = [0, 1, 2, 3, 4].flatMap((i) => [mv('a', 80 * k, 0.3 + seg * i, seg), mv('o', 60 * k, 0.3 + seg * i, seg)]);
  const msgs = [0, 1, 2, 3].flatMap((i) => flash(`g${i + 1}`, 0.3 + seg * (i + 1) - 0.4, seg - 0.1));
  return problem({
    id: 'e11-chase',
    title: '同向追趕：追上要多久',
    grade: 'elementary',
    topic: '速率差',
    source: SRC,
    statement: '乙在甲前方 100 公尺。甲分速 80 公尺、乙分速 60 公尺，兩人同時同方向出發，甲幾分鐘後追上乙？',
    answer: '5 分鐘後追上',
    keyTakeaway: '追趕時，距離每分鐘縮短「速率差」：追上時間 = 原本距離 ÷ 速率差。',
    formulaSteps: [
      { label: '速率差', expression: '80 − 60', result: '20 公尺／分', color: C.blue },
      { label: '追上時間', expression: '100 ÷ 20', result: '5 分鐘', color: C.red },
    ],
    b,
    steps: [
      step('s1', '前後相差 100 公尺', '乙在前面，甲在後面，兩人相距一百公尺。甲跑得比較快，想要追上乙。', 6, [...showAll(['l1', 'l2'], 0, 0.2), pop('a', 0.8), pop('at', 0.8), pop('o', 1.1), pop('ot', 1.1), draw('gap0', 1.8, 0.8), show('gap0T', 2.2), show('ra', 2.6), show('ro', 3)]),
      step('s2', '一點一點追近', '每過一分鐘，甲多跑二十公尺，所以兩人的距離，每分鐘縮短二十公尺。', 9, [hide('gap0', 0), hide('gap0T', 0), ...acts, ...msgs, show('g5', 0.3 + seg * 5 - 0.3), hl('a', 7.6), hl('o', 7.6)], '每分鐘追近 80 − 60 = 20 公尺', C.green),
      step('s3', '追上時間', '要追完一百公尺，需要一百除以二十，也就是五分鐘。追趕要用速率差。', 6.5, [pop('fin', 0.5), hl('fin', 0.8)], '追上時間 = 距離 ÷ 速率差', C.red),
    ],
  });
}

/* ---------- 12. 環形跑道 ---------- */
function e12(): GeometryProblem {
  const b = new B();
  const k = 1.6;
  b.els.push({
    type: 'path',
    id: 'oval',
    d: 'M 260 130 H 540 A 70 70 0 0 1 540 270 H 260 A 70 70 0 0 1 260 130 Z',
    fill: '#fed7aa',
    fillOpacity: 0.4,
    stroke: '#b45309',
    strokeWidth: 6,
    zIndex: 0,
  });
  b.label('o400', 400, 200, '一圈 400 公尺', { size: 22, color: '#b45309' })
    .runner('b0', 380, 130, C.blue, '哥')
    .runner('s0', 420, 130, C.pink, '妹')
    .label('bs', 190, 100, '哥哥 秒速 3 公尺 ←', { color: C.blue, bg: '#eff6ff', size: 17 })
    .label('ss', 610, 100, '→ 妹妹 秒速 5 公尺', { color: C.pink, bg: '#fdf2f8', size: 17 })
    .label('cut', 400, 330, '把跑道剪開拉直：從同一點出發，往相反方向跑', { size: 20, bg: '#f8fafc' })
    .line('str', 80, 220, 720, 220, { color: '#b45309', w: 8 })
    .label('sl', 80, 295, '起點', { size: 16 })
    .label('sr', 720, 295, '起點（同一點）', { size: 16 })
    .label('len', 400, 295, '全長 400 公尺', { size: 18, color: '#b45309' })
    .runner('b1', 80, 190, C.blue, '哥')
    .runner('s1', 720, 250, C.pink, '妹')
    .label('sum', 400, 130, '兩人合起來跑完一圈，就相遇了', { size: 22, color: C.green, bg: '#ecfdf5' })
    .label('fin', 400, 340, '400 ÷ (3 + 5) = 50 秒', { size: 30, color: C.red, bg: '#fef2f2' });
  return problem({
    id: 'e12-loop',
    title: '環形跑道：反方向相遇',
    grade: 'elementary',
    topic: '速率和',
    source: SRC,
    statement: '操場一圈 400 公尺。哥哥秒速 3 公尺、妹妹秒速 5 公尺，兩人同時從起點往反方向跑，幾秒後相遇？',
    answer: '50 秒後相遇',
    keyTakeaway: '環形跑道反向跑，兩人合起來跑完一圈就相遇：時間 = 一圈長度 ÷ 速率和。',
    formulaSteps: [
      { label: '速率和', expression: '3 + 5', result: '8 公尺／秒', color: C.blue },
      { label: '相遇時間', expression: '400 ÷ 8', result: '50 秒', color: C.red },
    ],
    b,
    steps: [
      step('s1', '操場一圈 400 公尺', '操場跑道一圈四百公尺。哥哥和妹妹從同一個起點，往相反方向出發。', 7, [draw('oval', 0, 1.2), show('o400', 1), pop('b0', 1.6), pop('b0t', 1.6), pop('s0', 1.6), pop('s0t', 1.6), show('bs', 2.4), show('ss', 2.8)]),
      step('s2', '拉直跑道', '想像把跑道在起點剪開、拉直。哥哥從左邊出發往右，妹妹從右邊出發往左，就像兩人面對面相向而行。', 8, [...hideAll(['oval', 'o400', 'b0', 'b0t', 's0', 's0t', 'bs', 'ss']), show('cut', 0.5), ...showAll(['str', 'sl', 'sr', 'len'], 1, 0.3), pop('b1', 2.6), pop('b1t', 2.6), pop('s1', 2.6), pop('s1t', 2.6)]),
      step('s3', '一起跑完 400 公尺', '每一秒鐘，兩人合起來靠近三加五，等於八公尺。', 9, [hide('cut', 0), mv('b1', 3 * 50 * k, 0.3, 6), mv('s1', -5 * 50 * k, 0.3, 6), show('sum', 0.6), hl('b1', 6.4), hl('s1', 6.4)], '每秒靠近 3 + 5 = 8 公尺', C.green),
      step('s4', '相遇時間', '四百除以八，等於五十。五十秒後，兩人就會相遇。', 6, [hide('sum', 0), pop('fin', 0.5), hl('fin', 0.8)], '相遇時間 = 一圈 ÷ 速率和', C.red),
    ],
  });
}

export const elementaryB = [e7, e8, e9, e10, e11, e12].map((f) => f());
