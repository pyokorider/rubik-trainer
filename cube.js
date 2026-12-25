/* Mô phỏng khối Rubik: trạng thái 54 ô màu, công thức, và hình chiếu 3D. */
const AX = { x: 0, y: 1, z: 2 };
// ký hiệu: [trục, các lớp bị xoay, số góc vuông quanh chiều dương của trục]
const MOVES = {
  R: ['x', [1], -1], L: ['x', [-1], 1], M: ['x', [0], 1],
  U: ['y', [1], -1], D: ['y', [-1], 1], E: ['y', [0], 1],
  F: ['z', [1], -1], B: ['z', [-1], 1], S: ['z', [0], -1],
  r: ['x', [0, 1], -1], l: ['x', [-1, 0], 1], u: ['y', [0, 1], -1],
  d: ['y', [-1, 0], 1], f: ['z', [0, 1], -1], b: ['z', [-1, 0], 1],
  x: ['x', [-1, 0, 1], -1], y: ['y', [-1, 0, 1], -1], z: ['z', [-1, 0, 1], -1]
};
const FACES = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };

function rot90(v, a, q) {
  let [x, y, z] = v;
  for (let i = 0; i < ((q % 4) + 4) % 4; i++) {
    if (a === 0) [y, z] = [-z, y];
    else if (a === 1) [z, x] = [-x, z];
    else [x, y] = [-y, x];
  }
  return [x + 0, y + 0, z + 0];
}
function solved() {
  const out = [];
  for (const f in FACES) {
    const n = FACES[f], a = n.findIndex(v => v), o = [0, 1, 2].filter(i => i !== a);
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
      const p = [0, 0, 0]; p[a] = n[a]; p[o[0]] = i; p[o[1]] = j;
      out.push({ p, n, c: f });
    }
  }
  return out;
}
function parseMove(s) {
  const [axis, layers, q] = MOVES[s[0]];
  const inv = s.includes("'"), two = s.includes('2');
  return { s, a: AX[axis], layers, q: (two ? 2 : 1) * (inv ? -q : q), two };
}
/* "(R U R') U2" -> các nhóm [[R,U,R'],[U2]]; "( ... )3" lặp nhóm 3 lần */
function parseAlg(alg) {
  const groups = [];
  for (const m of alg.matchAll(/\(([^)]*)\)(\d?)|([^()]+)/g)) {
    const list = (m[1] ?? m[3]).trim().split(/\s+/).filter(Boolean);
    if (!list.length) continue;
    for (let i = 0; i < (+m[2] || 1); i++) groups.push({ paren: m[1] != null, moves: list });
  }
  return groups;
}
const turn = (st, m) => st.map(s => m.layers.includes(s.p[m.a])
  ? { ...s, p: rot90(s.p, m.a, m.q), n: rot90(s.n, m.a, m.q) } : s);
const key = v => v.join();

/* Trạng thái bắt đầu của một trường hợp = làm ngược công thức từ khối đã giải,
   rồi tô lại màu sao cho tâm vàng ở trên, tâm đỏ ở trước, tâm xanh lá bên phải. */
function startState(moves) {
  let st = solved();
  for (const m of [...moves].reverse()) st = turn(st, { ...m, q: -m.q });
  const map = {};
  for (const s of st) if (s.p.filter(v => v).length === 1)
    map[s.c] = Object.keys(FACES).find(f => key(FACES[f]) === key(s.n));
  return st.map(s => ({ ...s, c: map[s.c] }));
}
function pieces(st) {
  const g = {};
  for (const s of st) (g[key(s.p)] ||= []).push(s);
  return Object.values(g);
}
/* Tô xám những ô không cần nhìn ở từng bước. */
function mask(st, kind) {
  if (kind !== 'f2l' && kind !== 'oll') return st;
  const hide = new Set();
  for (const pc of pieces(st)) {
    if (pc.length === 1 || !pc.some(s => s.c === 'U')) continue;
    for (const s of pc) if (kind === 'f2l' || s.c !== 'U') hide.add(s);
  }
  return st.map(s => hide.has(s) ? { ...s, c: 'X' } : s);
}

/* ---------- hình chiếu ---------- */
const COLORS = { U: [255, 214, 10], D: [250, 250, 248], F: [226, 33, 39], B: [255, 122, 0], R: [0, 166, 81], L: [0, 92, 214], X: [122, 128, 138], K: [22, 23, 27] };
function rotA(v, a, t) {
  const c = Math.cos(t), s = Math.sin(t), [x, y, z] = v;
  return a === 0 ? [x, y * c - z * s, y * s + z * c] : a === 1 ? [x * c + z * s, y, -x * s + z * c] : [x * c - y * s, x * s + y * c, z];
}
/* Ô màu: hình vuông bo góc, dựng thẳng trong không gian 3D để méo đúng phối cảnh. */
const TILE = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([i, j], c) => [0, 1, 2, 3].map(q => {
  const t = (c + q / 3) * Math.PI / 2; return [i * .32 + Math.cos(t) * .12, j * .32 + Math.sin(t) * .12];
}));
/* Trả về danh sách đa giác đã sắp từ xa tới gần, toạ độ quanh gốc 0. */
function scene(st, { yaw = -0.52, pitch = 0.5, dist = 11, move = null, t = 0 } = {}) {
  const cam = p => rotA(rotA(p, 1, yaw), 0, pitch);
  const eye = rotA(rotA([0, 0, dist], 0, -pitch), 1, -yaw);
  const proj = p => { const q = cam(p), k = dist / (dist - q[2]); return [q[0] * k, -q[1] * k]; };
  const a = move ? move.a : 0, ang = move ? move.q * Math.PI / 2 * t : 0;
  const o = [0, 1, 2].filter(i => i !== a), out = [];
  const slabs = [-1, 0, 1].sort((p, q) => Math.abs(q - eye[a]) - Math.abs(p - eye[a]));
  for (const L of slabs) {
    const th = move && move.layers.includes(L) ? ang : 0;
    const R = v => th ? rotA(v, a, th) : v;
    const poly = (n, pts, c, sticker) => {
      const N = R(n), P = pts.map(R);
      const h = P.length / 2, mid = [0, 1, 2].map(i => (P[0][i] + P[h][i]) / 2);
      if (N[0] * (eye[0] - mid[0]) + N[1] * (eye[1] - mid[1]) + N[2] * (eye[2] - mid[2]) <= 0) return;
      const v = cam(N), lit = 0.88 + 0.12 * Math.max(0, v[1] * .75 + v[2] * .35 - v[0] * .25);
      out.push({ pts: P.map(proj), fill: `rgb(${COLORS[c].map(x => Math.round(x * lit))})`, sticker });
    };
    const quad = (n, ctr, h1, h2) => {
      const k = n.findIndex(v => v), e = [0, 1, 2].filter(i => i !== k);
      return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
        const p = [...ctr]; p[e[0]] += i * h1; p[e[1]] += j * h2; return p;
      });
    };
    const tile = (n, ctr) => {
      const k = n.findIndex(v => v), e = [0, 1, 2].filter(i => i !== k);
      return TILE.map(([i, j]) => { const p = [...ctr]; p[e[0]] += i; p[e[1]] += j; return p; });
    };
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
      const n = [0, 0, 0], c = [0, 0, 0]; n[k] = s; c[a] = L;
      c[k] = k === a ? L + s * .5 : s * 1.5;
      const e = [0, 1, 2].filter(i => i !== k);
      poly(n, quad(n, c, e[0] === a ? .5 : 1.5, e[1] === a ? .5 : 1.5), 'K', false);
    }
    for (const s of st) if (s.p[a] === L)
      poly(s.n, tile(s.n, s.p.map((v, i) => v + s.n[i] * .505)), s.c, true);
  }
  return out;
}
function sceneSVG(st, opt) {
  const f = p => p.map(q => q.map(v => v.toFixed(2)).join()).join(' ');
  return '<svg viewBox="-2.75 -2.75 5.5 5.5" aria-hidden="true" stroke-linejoin="round">' + scene(st, opt).map(p =>
    `<polygon points="${f(p.pts)}" fill="${p.fill}"${p.sticker ? '' : ` stroke="${p.fill}" stroke-width=".03"`}/>`).join('') + '</svg>';
}
/* Nhìn từ trên xuống: 9 ô mặt trên + các dải màu cạnh bên + mũi tên hoán vị cho PLL. */
function topSVG(st, arrows = []) {
  const col = c => `rgb(${COLORS[c]})`;
  let h = '<svg viewBox="-2.3 -2.3 4.6 4.6" aria-hidden="true"><rect x="-1.55" y="-1.55" width="3.1" height="3.1" rx=".16" fill="#16171b"/>';
  for (const s of st) {
    if (s.p[1] !== 1) continue;
    const [x, , z] = s.p;
    if (s.n[1] === 1) h += `<rect x="${x - .44}" y="${z - .44}" width=".88" height=".88" rx=".12" fill="${col(s.c)}"/>`;
    else {
      const w = s.n[0] ? .26 : .88, g = s.n[0] ? .88 : .26;
      h += `<rect x="${x + s.n[0] * .8 - w / 2}" y="${z + s.n[2] * .8 - g / 2}" width="${w}" height="${g}" rx=".09" fill="${col(s.c)}"/>`;
    }
  }
  for (const { a, b, both } of arrows) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l];
    const p = [a[0] + u[0] * .16, a[1] + u[1] * .16], q = [b[0] - u[0] * .16, b[1] - u[1] * .16];
    const head = (t, s) => `<polygon points="${[[t[0], t[1]], [t[0] - s * u[0] * .34 - u[1] * .2, t[1] - s * u[1] * .34 + u[0] * .2], [t[0] - s * u[0] * .34 + u[1] * .2, t[1] - s * u[1] * .34 - u[0] * .2]].map(v => v.map(n => n.toFixed(3))).join(' ')}" fill="#16171b"/>`;
    const s0 = both ? .25 : 0;
    h += `<line x1="${p[0] + u[0] * s0}" y1="${p[1] + u[1] * s0}" x2="${q[0] - u[0] * .25}" y2="${q[1] - u[1] * .25}" stroke="#16171b" stroke-width=".1"/>` + head(q, 1) + (both ? head(p, -1) : '');
  }
  return h + '</svg>';
}
/* Với PLL: mỗi viên tầng trên phải đi đâu. want = [số góc, số cạnh] cần đổi chỗ. */
function pllArrows(st, want) {
  const home = {};
  for (const pc of pieces(solved())) home[pc.map(s => s.c).sort().join('')] = pc[0].p;
  const top = pieces(st).filter(pc => pc.length > 1 && pc[0].p[1] === 1);
  for (let k = 0; k < 4; k++) {
    const mv = top.map(pc => [pc[0].p, rot90(home[pc.map(s => s.c).sort().join('')], 1, k), pc.length])
      .filter(([p, q]) => key(p) !== key(q));
    const c = mv.filter(m => m[2] === 3).length;
    if (c !== want[0] || mv.length - c !== want[1]) continue;
    const out = [];
    for (const [p, q] of mv) {
      const back = mv.some(([r, s]) => key(r) === key(q) && key(s) === key(p));
      if (back && key(p) > key(q)) continue;
      out.push({ a: [p[0], p[2]], b: [q[0], q[2]], both: back });
    }
    return out;
  }
  return null;
}
