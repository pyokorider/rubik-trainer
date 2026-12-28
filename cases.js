/* Dữ liệu trường hợp. F2L theo f2l-trainer.top; OLL, PLL theo bộ CFOP phổ biến. */
const SETS = {
  f2l: {
    name: 'F2L', layer: 'Tầng 2', goal: 'Ghép góc trắng với cạnh rồi đưa cả cặp vào khe trước-phải.',
    groups: [
      ['Đưa vào khe cơ bản', { 4: "(R U R')", 3: "y (L' U' L)", 1: "U (R U' R')", 2: "y U' (L' U L)" }],
      ['Trắng hướng trước, cạnh đúng chiều', { 5: "(U' R U R') U2 (R U' R')", 7: "U' (R U2 R') U2 (R U' R')", 15: "R' D' (R U' R') D R (U R U' R')" }],
      ['Trắng hướng trước, cạnh ngược chiều', { 9: "U' (R U' R') d (R' U' R)", 11: "U' (R U2 R') d (R' U' R)", 13: "d (R' U R U') (R' U' R)" }],
      ['Trắng hướng bên, cạnh đúng chiều', { 10: "U' (R U R' U) (R U R')", 12: "(R U' R') U (R U' R') U2 (R U' R')", 14: "U' (R U' R' U) (R U R')" }],
      ['Trắng hướng bên, cạnh ngược chiều', { 6: "U' (r U' R' U) (R U r')", 8: "d (R' U2 R) U2 (R' U R)", 16: "U F (U R U' R') F' (R U R')" }],
      ['Trắng hướng lên, cạnh đúng chiều', { 17: "(R U2 R') U' (R U R')", 19: "U (R U2 R') U (R U' R')", 21: "(R U' R') U2 (R U R')", 23: "(R U' R') U' (R U R') U2 (R U R')" }],
      ['Trắng hướng lên, cạnh ngược chiều', { 18: "y' (R' U2 R) U (R' U' R)", 20: "d' (L' U2 L) (U' L' U L)", 22: "(r U' r') U2 (r U r')", 24: "F U (R U' R' F') (R U' R')" }],
      ['Cạnh đã vào khe đúng', { 32: "(U R U' R')3", 33: "U' (R U' R') U2 (R U' R')", 34: "U (R U R') U2 (R U R')", 38: "(R U R' U') (R U2 R') U' (R U R')", 39: "(R U' R' U) (R U2 R') U (R U' R')" }],
      ['Cạnh trong khe bị lật', { 31: "U' (R' F R F') (R U' R')", 35: "(U' R U R') d (R' U' R)", 36: "U (F' U' F) U' (R U R')", 40: "(r U' r' U2 r U r') (R U R')", 41: "(R U' R') (r U' r' U2 r U r')", 37: "(R U' R') d (R' U2 R) U2 (R' U R)" }],
      ['Góc trong khe, cạnh đúng chiều', { 27: "(R U' R' U) (R U' R')", 30: "(R U R' U') (R U R')", 25: "U' (R' F R F') (R U R')" }],
      ['Góc trong khe, cạnh ngược chiều', { 29: "(R' F R F') (U R U' R')", 28: "(R U R' U') (F R' F' R)", 26: "U (R U' R') (F R' F' R)" }]
    ]
  },
  oll: {
    name: 'OLL', layer: 'Tầng 3, bước 1', goal: 'Định hướng tầng trên: đưa cả mặt trên về màu vàng.',
    groups: [
      ['Chữ thập', { 21: "R U2 R' U' R U R' U' R U' R'", 22: "R U2 R2 U' R2 U' R2 U2 R", 23: "R2 D' R U2 R' D R U2 R", 24: "r U R' U' r' F R F'", 25: "F' r U R' U' r' F R", 26: "R U2 R' U' R U' R'", 27: "R U R' U R U2 R'" }],
      ['Bốn góc đã đúng', { 28: "r U R' U' r' R U R U' R'", 57: "R U R' U' M' U R U' r'" }],
      ['Chữ T', { 33: "R U R' U' R' F R F'", 45: "F R U R' U' F'" }],
      ['Hình vuông', { 5: "l' U2 L U L' U l", 6: "r U2 R' U' R U' r'" }],
      ['Chữ C', { 34: "R U R2 U' R' F R U R U' F'", 46: "R' U' R' F R F' U R" }],
      ['Chữ W', { 36: "L' U' L U' L' U L U L F' L' F", 38: "R U R' U R U' R' U' R' F R F'" }],
      ['Chữ P', { 31: "R' U' F U R U' R' F' R", 32: "L U F' U' L' U L F L'", 43: "F' U' L' U L F", 44: "F U R U' R' F'" }],
      ['Tia chớp nhỏ', { 7: "r U R' U R U2 r'", 8: "l' U' L U' L' U2 l", 11: "r U R' U R' F R F' R U2 r'", 12: "M' R' U' R U' R' U2 R U' R r'" }],
      ['Tia chớp lớn', { 39: "L F' L' U' L U F U' L'", 40: "R' F R U R' U' F' U R" }],
      ['Hình cá', { 9: "R U R' U' R' F R2 U R' U' F'", 10: "R U R' U R' F R F' R U2 R'", 35: "R U2 R2 F R F' R U2 R'", 37: "F R' F' R U R U' R'" }],
      ['Quân mã', { 13: "F U R U' R2 F' R U R U' R'", 14: "R' F R U R' F' R F U' F'", 15: "l' U' l L' U' L U l' U l", 16: "r U r' R U R' U' r U' r'" }],
      ['Chữ L nhỏ', { 47: "R' U' R' F R F' R' F R F' U R", 48: "F R U R' U' R U R' U' F'", 49: "r U' r2 U r2 U r2 U' r", 50: "r' U r2 U' r2 U' r2 U r'", 53: "l' U2 L U L' U' L U L' U l", 54: "r U2 R' U' R U R' U' R U' r'" }],
      ['Chữ I', { 51: "F U R U' R' U R U' R' F'", 52: "R U R' U R U' B U' B' R'", 55: "R' F R U R U' R2 F' R2 U' R' U R U R'", 56: "r' U' r U' R' U R U' R' U R r' U r" }],
      ['Hình lạ', { 29: "R U R' U' R U' R' F' U' F R U R'", 30: "F R' F R2 U' R' U' R U R' F2", 41: "R U R' U R U2 R' F R U R' U' F'", 42: "R' U' R U' R' U2 R F R U R' U' F'" }],
      ['Dấu chấm', { 1: "R U2 R2 F R F' U2 R' F R F'", 2: "r U r' U2 r U2 R' U2 R U' r'", 3: "r' R2 U R' U r U2 r' U M'", 4: "M U' r U2 r' U' R U' R' M'", 17: "F R' F' R2 r' U R U' R' U' M'", 18: "r U R' U R U2 r2 U' R U' R' U2 r", 19: "r' R U R U R' U' M' R' F R F'", 20: "r U R' U' M2 U R U' R' U' M'" }]
    ]
  },
  pll: {
    name: 'PLL', layer: 'Tầng 3, bước 2', goal: 'Hoán vị tầng trên: đưa từng viên về đúng chỗ, hoàn thành khối.',
    groups: [
      ['Chỉ đổi cạnh', { Ua: "M2 U M U2 M' U M2", Ub: "M2 U' M U2 M' U' M2", H: "M2 U M2 U2 M2 U M2", Z: "M' U M2 U M2 U M' U2 M2" }],
      ['Chỉ đổi góc', { Aa: "x L2 D2 L' U' L D2 L' U L'", Ab: "x' L2 D2 L U L' D2 L U' L", E: "x' L' U L D' L' U' L D L' U' L D' L' U L D" }],
      ['Đổi hai góc kề', { T: "R U R' U' R' F R2 U' R' U' R U R' F'", F: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R", Ja: "x R2 F R F' R U2 r' U r U2", Jb: "R U R' F' R U R' U' R' F R2 U' R'", Ra: "R U' R' U' R U R D R' U' R D' R' U2 R'", Rb: "R2 F R U R U' R' F' R U2 R' U2 R" }],
      ['Đổi ba góc và ba cạnh', { Ga: "R2 U R' U R' U' R U' R2 U' D R' U R D'", Gb: "R' U' R U D' R2 U R' U R U' R U' R2 D", Gc: "R2 U' R U' R U R' U R2 U D' R U' R' D", Gd: "R U R' U' D R2 U' R U' R' U R' U R2 D'" }],
      ['Đổi hai góc chéo', { V: "R' U R' U' y R' F' R2 U' R' U R' F R F", Y: "F R U' R' U' R U R' F' R U R' U' R' F R F'", Na: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'", Nb: "R' U R U' R' F' U' F R U R' F R' F' R U' R" }]
    ]
  },
  note: {
    name: 'Ký hiệu', layer: 'Bắt đầu', goal: 'Mỗi chữ là một mặt. Dấu \u2032 là xoay ngược chiều kim đồng hồ, số 2 là xoay nửa vòng.',
    groups: [
      ['Xoay một mặt', Object.fromEntries("R R' L L' U U' D D' F F' B B' R2 U2".split(' ').map(m => [m, m]))],
      ['Xoay hai tầng', Object.fromEntries("r r' l l' f f' d d'".split(' ').map(m => [m, m]))],
      ['Xoay tầng giữa', Object.fromEntries("M M' M2 S S' E E'".split(' ').map(m => [m, m]))],
      ['Xoay cả khối', Object.fromEntries("x x' y y' z z'".split(' ').map(m => [m, m]))]
    ]
  }
};
/* số góc, số cạnh bị đổi chỗ ở mỗi PLL */
const PLL_MOVED = { Ua: [0, 3], Ub: [0, 3], H: [0, 4], Z: [0, 4], Aa: [3, 0], Ab: [3, 0], E: [4, 0], Ga: [3, 3], Gb: [3, 3], Gc: [3, 3], Gd: [3, 3] };
const TRIGGERS = "R U R' U'|R' F R F'|F R' F' R|R U2 R'|R U R'|R U' R'|R' U' R|R' U2 R|R' U R|L' U' L|L' U L|L U L'|l' U l|r U r'|r U' r'".split('|').map(t => t.split(' '));
function autoGroup(alg) {
  if (alg.includes('(')) return alg;
  const m = alg.split(' '), out = [];
  for (let i = 0; i < m.length;) {
    const t = m.length > 4 && TRIGGERS.find(t => t.every((x, k) => m[i + k] === x));
    if (t) { out.push('(' + t.join(' ') + ')'); i += t.length; } else out.push(m[i++]);
  }
  return out.join(' ');
}
const CASES = {};
for (const k in SETS) {
  CASES[k] = [];
  for (const [group, list] of SETS[k].groups)
    for (const id of Object.keys(list)) CASES[k].push({ set: k, id, group, raw: list[id] });
  // JS tự xếp khoá số tăng dần nên thứ tự trong nhóm luôn ổn định
}
function prepare(c) {
  if (c.start) return c;
  c.groups = parseAlg(autoGroup(c.raw));
  c.moves = c.groups.flatMap(g => g.moves).map(parseMove);
  c.full = c.set === 'note' ? solved() : startState(c.moves);
  c.start = mask(c.full, c.set);
  c.title = c.set === 'note' ? c.id : `${SETS[c.set].name} ${c.id}`;
  return c;
}

/* Soi gương trái/phải: đổi R<->L và đảo chiều; M và x giữ nguyên vì trục nằm ngang. */
const mirrorAlg = alg => alg.replace(/([A-Za-z])(2?'?)/g, (_, k, s) => {
  const f = { R: 'L', L: 'R', r: 'l', l: 'r' }[k] || k;
  return f + (k === 'M' || k === 'x' || s.includes('2') ? s : s ? '' : "'");
});
const waysOf = c => c.set === 'f2l' ? WAYS[c.id] : [c.raw];
/* Mặt trắng của góc cần ghép quay hướng nào, dù góc ở tầng trên hay đã nằm trong khe: 'up' | 'front' | 'side' | 'down' */
function whiteDir(c) {
  const w = variant(c, 'R', 0).full.filter(s => s.c === 'D');
  const s = w.find(s => s.p[1] === 1) || w.find(s => s.p.join() === '1,-1,1');
  return s.n[1] ? (s.n[1] > 0 ? 'up' : 'down') : s.n[2] ? 'front' : 'side';
}
const variants = new Map();
/* Cùng trường hợp, cầm mặt bên của khe ra phía trước (khe phải: xanh lá, khe trái: xanh dương). Màu giữ nguyên, chỉ đổi góc cầm. */
function variantTurned(c, side, i) {
  const k = [c.id, side, i, 'x'].join();
  if (!variants.has(k)) {
    const raw = WAYS_TURNED[c.id][i], groups = parseAlg(side === 'L' ? mirrorAlg(raw) : raw);
    const full = turn(variant(c, side, 0).full, parseMove(side === 'L' ? "y'" : 'y'));
    variants.set(k, { ...c, groups, moves: groups.flatMap(g => g.moves).map(parseMove), full, start: mask(full, 'f2l') });
  }
  return variants.get(k);
}
function variant(c, side, i) {
  const k = [c.set, c.id, side, i].join();
  if (!variants.has(k)) {
    const raw = waysOf(c)[i];
    variants.set(k, prepare({ ...c, start: null, raw: side === 'L' ? mirrorAlg(raw) : raw }));
  }
  return variants.get(k);
}
