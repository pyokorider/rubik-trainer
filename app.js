{
const $ = (s, r = document) => r.querySelector(s), main = $('#main'), pop = $('#pop');
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  back: ic('<path d="M15 5l-7 7 7 7"/>'), next: ic('<path d="M9 5l7 7-7 7"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 001.5.86l11-6.8a1 1 0 000-1.72l-11-6.8A1 1 0 008 5.2z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.2"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2"/></svg>',
  prev1: ic('<path d="M18 6l-8 6 8 6z" fill="currentColor"/><path d="M6 6v12"/>'), next1: ic('<path d="M6 6l8 6-8 6z" fill="currentColor"/><path d="M18 6v12"/>'),
  restart: ic('<path d="M4 5v5h5"/><path d="M4.6 10A8 8 0 114 13.5"/>'), loop: ic('<path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 013-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 01-3 3H4"/>'),
  x: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  pin: ic('<path class="f" d="M8.5 3.5h7l-.8 6.2 3.3 3.3v2H6v-2l3.3-3.3z"/><path d="M12 15v6"/>'),
  copy: ic('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>')
};
/* Biểu tượng thanh tab trên iPhone */
const TAB = {
  f2l: ic('<path d="M12 2.8l8 4.4v9.6l-8 4.4-8-4.4V7.2z"/><path d="M4 11.6l8 4.4 8-4.4M12 11.6v9.6M4 7.2l8 4.4 8-4.4"/>'),
  oll: ic('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/>'),
  pll: ic('<path d="M4 8h15l-4-4M20 16H5l4 4"/>'),
  note: ic('<path d="M5 19V5h5a4 4 0 010 8H5M10 13l4.5 6M18.5 4.5L17.5 8"/>'),
  timer: ic('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.8h5"/>')
};
const phone = matchMedia('(max-width:860px),(max-height:520px)');
const ST = ['Chưa học', 'Đang học', 'Đã thuộc'], SPEEDS = [.25, .5, 1, 1.5, 2];
const show = m => m.replace("'", '′');            // dấu phẩy trên đẹp hơn khi hiển thị

/* ----- lưu tiến độ ----- */
/* Trên Mac, dữ liệu do phần Swift giữ trong ~/Library/Application Support/RubikTrainer/data.json; webapp: webapp/webapp.js */
const saved = window.__saved || {}, native = window.__native || window.webkit?.messageHandlers;
const store = { get: (k, d) => saved[k] ?? d, set(k, v) { saved[k] = v; native?.save?.postMessage({ key: k, json: JSON.stringify(v) }); } };
let prog = store.get('progress', {}), speed = store.get('speed', 1), loop = store.get('loop', false), filter = -1, dir = '';
let side = store.get('side', 'R'), chosen = store.get('ways', {}), pins = store.get('pins', {});   // ways: cách đang xem trong popup; pins: cách ghi ngoài thẻ
/* Bản 27/12/2026 bỏ 10 cách trùng: đổi số thứ tự đã lưu một lần cho khớp danh sách mới. {trường hợp: {cách bị bỏ: cách giống nó}} */
if (!store.get('waysV', 0)) {
  const gone = { 7: { 1: 0 }, 8: { 1: 0 }, 11: { 1: 0 }, 15: { 16: 12 }, 20: { 1: 0 }, 22: { 1: 0 }, 33: { 1: 0, 3: 0 }, 37: { 1: 0 }, 39: { 1: 0 } };
  for (const [key, o] of [['ways', chosen], ['pins', pins]]) {
    let moved = false;
    for (const id in gone) { const i = o['f2l-' + id]; if (i > 0) { const k = gone[id][i] ?? i; o['f2l-' + id] = k - Object.keys(gone[id]).filter(g => g < k).length; moved = true; } }
    if (moved) store.set(key, o);
  }
  store.set('waysV', 1);
}
const slug = c => c.set === 'note' ? 'note-' + CASES.note.indexOf(c) : `${c.set}-${c.id}`;
const stat = c => prog[slug(c)] || 0;
const sideOf = c => c.set === 'f2l' ? side : 'R';
/* Cầm mặt nào phía trước: mặt đỏ, hoặc mặt bên của khe (xanh lá / xanh dương), khi đó khe sang bên kia.
   Mỗi trường hợp chỉ ghim một công thức: faces nhớ ghim đó thuộc mặt nào, thẻ ngoài danh sách hiện theo mặt ấy.
   view = trường hợp đang mở trong popup và mặt đang xem (chưa chắc là mặt đã ghim).
   seen = khe nằm bên nào trên màn hình; số thứ tự cách làm của mặt bên lưu với khoá có đuôi -x. */
const faces = store.get('faces', {});
let view = null;
const pinnedT = c => c.set === 'f2l' && !!faces[slug(c)];
const isT = c => view?.c === c ? view.turned : pinnedT(c);
const seen = c => (side === 'L') !== isT(c) ? 'L' : 'R';
const waysAt = c => isT(c) ? WAYS_TURNED[c.id] : waysOf(c);
const variantAt = (c, i) => isT(c) ? variantTurned(c, side, i) : variant(c, sideOf(c), i);
const wayKey = c => slug(c) + (isT(c) ? '-x' : '');
const wayOf = c => Math.min(chosen[wayKey(c)] || 0, waysAt(c).length - 1);
const pinOf = c => Math.min(pins[wayKey(c)] || 0, waysAt(c).length - 1);
const homeYaw = c => c.set === 'f2l' && seen(c) === 'L' ? .52 : -.52;
const thumb = c => {
  const v = variantAt(c, 0);
  if (c.set === 'f2l') return sceneSVG(v.start, { yaw: homeYaw(c) });
  if (c.set === 'note') { const m = v.moves[0]; return sceneSVG(v.start, { move: m, t: m.two ? .22 : .38 }); }
  return topSVG(v.start, c.set === 'pll' ? pllArrows(v.full, PLL_MOVED[c.id] || [2, 2]) : []);
};
const viewSeg = (c, turned = isT(c)) => `<div class="segs"><div class="lr face" role="group" aria-label="Cầm mặt nào phía trước"><button data-turned="0" aria-pressed="${!turned}"><i style="--c:#e22127"></i><span><em>Mặt </em>đỏ</span></button><button data-turned="1" aria-pressed="${turned}"><i style="--c:${side === 'L' ? '#005cd6' : '#00a651'}"></i><span><em>Mặt </em>xanh<em> ${side === 'L' ? 'dương' : 'lá'}</em></span></button></div><div class="lr" role="group" aria-label="Khe trái hay phải">${[['L', 'Trái'], ['R', 'Phải']].map(([s, l]) => `<button data-side="${(s === 'L') !== turned ? 'L' : 'R'}" aria-pressed="${seen(c) === s}">${l}</button>`).join('')}</div></div>`;
/* Tên nhóm viết theo mặt đỏ phía trước; đổi góc cầm thì trước và bên hoán đổi */
const groupOf = c => isT(c) ? c.group.replace(/hướng (trước|bên)/, (_, d) => 'hướng ' + (d === 'trước' ? 'bên' : 'trước')) : c.group;
const dirOf = c => { const d = whiteDir(c); return isT(c) ? { front: 'side', side: 'front' }[d] || d : d; };

/* ----- mô tả một bước bằng lời ----- */
const WHO = { R: 'Mặt phải', L: 'Mặt trái', U: 'Tầng trên', D: 'Tầng dưới', F: 'Mặt trước', B: 'Mặt sau', M: 'Lớp giữa dọc', E: 'Lớp giữa ngang', S: 'Lớp sau mặt trước', r: 'Hai lớp bên phải', l: 'Hai lớp bên trái', u: 'Hai tầng trên', d: 'Hai tầng dưới', f: 'Hai lớp trước', b: 'Hai lớp sau', x: 'Cả khối', y: 'Cả khối', z: 'Cả khối' };
const UPDOWN = { R: 1, r: 1, x: 1, L: 0, l: 0, M: 0 }, LR = { U: 'trái', u: 'trái', y: 'trái', D: 'phải', d: 'phải', E: 'phải' };
function say(m) {
  const k = m.s[0], inv = m.s.includes("'");
  if (m.two) return `${WHO[k]} xoay nửa vòng`;
  if (k in UPDOWN) return `${WHO[k]} xoay ${(UPDOWN[k] ^ inv) ? 'lên' : 'xuống'}`;
  if (k in LR) return `${WHO[k]} xoay sang ${inv ? (LR[k] === 'trái' ? 'phải' : 'trái') : LR[k]}`;
  if (k === 'B' || k === 'b') return `${WHO[k]}: cạnh trên sang ${inv ? 'phải' : 'trái'}`;
  return `${WHO[k]} xoay ${inv ? 'ngược' : 'theo'} kim đồng hồ`;
}

/* ----- thanh bên ----- */
$('#logo').innerHTML = sceneSVG(solved());
function drawNav(cur) {
  $('#nav').innerHTML = ['f2l', 'oll', 'pll', 'note'].map(k => {
    const all = CASES[k], d = all.filter(c => stat(c) === 2).length, n = k !== 'note';
    return `<button data-go="${k}" aria-current="${k === cur}">${TAB[k].replace('<svg', '<svg class="ti"')}<b>${SETS[k].name}</b>${n ? `<span class="n">${d}/${all.length}</span>` : '<span></span>'}<span>${SETS[k].layer}</span>${n ? `<i style="--w:${d / all.length * 100}%"></i>` : ''}</button>`;
  }).join('') + `<button data-go="timer" aria-current="${cur === 'timer'}">${TAB.timer.replace('<svg', '<svg class="ti"')}<b>Bấm giờ</b><span></span><span>${Timer.summary()}</span></button>`;
}

/* ----- trang danh sách ----- */
const DIRS = [['', 'Mọi hướng'], ['up', 'Trắng hướng lên'], ['front', 'Trắng hướng trước'], ['side', 'Trắng hướng bên']];
/* Khối nhỏ ba mặt, tô trắng đúng mặt đang nói tới */
const dirIcon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${[['up', '12 2 21 7 12 12 3 7'], ['front', '3 7 12 12 12 22 3 17'], ['side', '21 7 12 12 12 22 21 17']].map(([k, p]) => `<polygon points="${p}" class="${k === d ? 'w' : ''}"/>`).join('')}</svg>`;
const inDir = c => c.set !== 'f2l' || !dir || dirOf(c) === dir;
const scrolls = {};
// Độ cuộn mà tại đó hàng lọc vừa chạm mép trên: đổi bộ lọc lúc đang ghim thì hàng lọc đứng yên, danh sách về đầu
const pinAt = () => { const s = $('.stats'); return s.offsetTop + s.offsetHeight - $('.list').offsetTop; };
/* Công thức đang ghim (mặc định là công thức đầu tiên), ghi nhỏ dưới mỗi trường hợp; mỗi cụm trong ngoặc giữ liền nhau khi xuống dòng */
const algLine = c => `<small class="alg">${variantAt(c, pinOf(c)).groups.map(g => { const t = g.moves.map(show).join(' '); return g.paren ? `<span>(${t})</span>` : t; }).join(' ')}</small>`;
/* Khung F2L: hai nửa Trái và Phải, nửa trái luôn là hình có khe nằm bên trái. Bấm nửa nào thì popup mở đúng bên đó */
function duo(c) {
  const keep = side, half = {};
  for (side of ['L', 'R']) { const at = seen(c); half[at] = `<button class="half" data-go="${slug(c)}" data-at="${side}" aria-label="F2L ${c.id}, ${at === 'L' ? 'trái' : 'phải'}"><i>${at === 'L' ? 'Trái' : 'Phải'}</i>${thumb(c)}${algLine(c)}</button>`; }
  side = keep;
  return `<div class="case duo"><span class="dot s${stat(c)}" title="${ST[stat(c)]}"></span><b>F2L ${c.id}</b>${half.L}${half.R}</div>`;
}
function listView(k) {
  const s = SETS[k], all = CASES[k], note = k === 'note';
  const okStat = c => note || filter < 0 || stat(c) === filter;
  const n = i => all.filter(c => inDir(c) && (i < 0 || stat(c) === i)).length;
  const pick = c => okStat(c) && inDir(c);
  const body = s.groups.map(([g]) => {
    const cs = all.filter(c => groupOf(c) === g && pick(c));
    return cs.length ? `<section><h2>${g}<span>${cs.length}</span></h2><div class="grid${k === 'f2l' ? ' two' : ''}">${cs.map(c => k === 'f2l' ? duo(c) : `<button class="case" data-go="${slug(c)}">${note ? '' : `<span class="dot s${stat(c)}" title="${ST[stat(c)]}"></span>`}${thumb(c)}<span class="t"><b>${c.set === 'note' ? show(c.id) : `${s.name} ${c.id}`}</b>${note ? '' : `${algLine(c)}`}</span></button>`).join('')}</div></section>` : '';
  }).join('');
  main.innerHTML = `<div class="view list"><div class="head"><div><h1>${s.name}</h1><p>${k === 'f2l' ? s.goal.replace('trước-phải', 'trước-trái hoặc trước-phải') : s.goal}</p></div>${Update.button()}</div>${note ? '' :
    `<div class="stats">${[-1, 0, 1, 2].map(i => `<button data-filter="${i}" aria-pressed="${filter === i}"><b>${n(i)}</b><span>${i < 0 ? 'Tất cả' : `<i class="dot s${i}"></i>${ST[i]}`}</span></button>`).join('')}</div>`}${k === 'f2l' ? `<div class="dirs" role="group" aria-label="Lọc theo hướng mặt trắng">${DIRS.map(([d, l]) => `<button data-dir="${d}" aria-pressed="${dir === d}">${d ? dirIcon(d) : ''}<b>${l.replace('Trắng hướng ', '<em>Trắng </em><u>hướng </u>')}</b><span>${all.filter(c => okStat(c) && (!d || dirOf(c) === d)).length}</span></button>`).join('')}</div>` : ''}${body || '<p class="none">Chưa có trường hợp nào ở mục này.</p>'}</div>`;
  const v = $('.list'); v.scrollTop = scrolls[k] || 0;
  v.addEventListener('scroll', () => scrolls[k] = v.scrollTop);
}

/* ----- trình phát ----- */
const PITCH = .5;
let P = null, raf = 0;
const len = m => (m.two ? 1.35 : 1) * 900;               // ms cho mỗi bước ở tốc độ 1×
const ease = t => { t = Math.min(1, t / .86); return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
const tokens = (v, live) => { let k = 0; const el = live ? 'button' : 'span';
  return `<div class="tok">${v.groups.map(g => `<div class="g${g.paren ? ' p' : ''}">${g.moves.map(m => `<${el} class="k"${live ? ` data-step="${k++}" title="Xem bước này"` : ''}>${show(m)}</${el}>`).join('')}</div>`).join('')}</div>`; };
/* Nạp công thức đang chọn vào trình phát */
function load(c, yaw) {
  const v = variantAt(c, wayOf(c)), states = [v.start];
  for (const m of v.moves) states.push(turn(states.at(-1), m));
  P = { c, v, states, n: v.moves.length, t: 0, stop: null, playing: false, yaw: yaw ?? homeYaw(c), pitch: P?.c === c ? P.pitch : PITCH, last: 0, home: false, ui: '' };
}
function popupView(c) {
  view = { c, turned: pinnedT(c) }; load(c);
  const s = SETS[c.set], near = CASES[c.set].filter(inDir), all = near.includes(c) ? near : CASES[c.set], i = all.indexOf(c), note = c.set === 'note', f2l = c.set === 'f2l';
  pop.innerHTML = `<div class="bar"><div><h1>${note ? show(c.id) : `${s.name} ${c.id}`}</h1><p>${groupOf(c)}</p></div>
   <button class="btn sq" data-go="${slug(all[(i - 1 + all.length) % all.length])}" aria-label="Trường hợp trước">${I.back}</button><button class="btn sq" data-go="${slug(all[(i + 1) % all.length])}" aria-label="Trường hợp sau">${I.next}</button><button class="btn sq" data-act="close" aria-label="Đóng">${I.x}</button></div>
  <div class="cols">
   <div class="stage"><div class="cv"><canvas aria-label="Khối Rubik 3D, kéo để xoay góc nhìn"></canvas><button class="reset" data-act="view" hidden>Về góc nhìn gốc</button></div>
    <div class="now"><b></b><span></span></div>
    <div class="ctl"><div class="seek"><div class="ticks"></div><input id="seek" type="range" min="0" step="0.001" value="0" aria-label="Tua video"></div>
     <div class="row"><div class="count"><span></span></div>
      <div class="keys"><button class="ib" data-act="prev" aria-label="Lùi một bước" title="Lùi một bước (←)">${I.prev1}</button><button class="play" data-act="play"></button><button class="ib" data-act="next" aria-label="Tiến một bước" title="Tiến một bước (→)">${I.next1}</button></div>
      <div class="opts"><button class="ib" data-act="restart" aria-label="Xem lại từ đầu" title="Xem lại từ đầu">${I.restart}</button><button class="ib" data-act="loop" aria-pressed="${loop}" aria-label="Lặp lại" title="Lặp lại">${I.loop}</button></div></div>
     <div class="rate"><span>Tốc độ</span><div class="speed" role="group" aria-label="Tốc độ">${SPEEDS.map(s => `<button data-speed="${s}" aria-pressed="${s === speed}">${String(s).replace('.', ',')}×</button>`).join('')}</div></div></div></div>
   <div class="info">${f2l ? viewSeg(c) : ''}<div class="lbl"><h2>${f2l ? `${waysAt(c).length} cách làm` : 'Công thức'}</h2><button class="btn sm" data-act="copy">${I.copy}<span>Chép</span></button></div>
    <div class="scr"></div>
    ${note ? '' : `<div class="seg" role="group" aria-label="Tiến độ của bạn">${ST.map((s, j) => `<button data-stat="${j}" aria-pressed="${stat(c) === j}"><i class="dot s${j}"></i>${s}</button>`).join('')}</div>`}</div>
  </div>`;
  const box = $('.cv', pop);
  let d = null;
  box.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; d = [e.clientX, e.clientY, P.yaw, P.pitch]; box.setPointerCapture(e.pointerId); P.home = false; });
  box.addEventListener('pointermove', e => { if (!d) return; P.yaw = d[2] + (e.clientX - d[0]) * .009; P.pitch = Math.max(-1.45, Math.min(1.45, d[3] + (e.clientY - d[1]) * .009)); $('.reset').hidden = false; paint(); });
  for (const ev of ['pointerup', 'pointercancel']) box.addEventListener(ev, () => d = null);
  $('#seek').addEventListener('input', e => { P.playing = false; P.stop = null; P.t = +e.target.value; paint(); });
  bind();
  sizeRO.disconnect(); sizeRO.observe(box);
}
/* Vẽ lại phần phụ thuộc công thức: danh sách cách làm, vạch bước, khung hình */
function bind() {
  const pinned = isT(P.c) === pinnedT(P.c) ? pinOf(P.c) : -1, c = P.c, f2l = c.set === 'f2l', w = wayOf(c), scr = $('.scr', pop), top = scr.scrollTop;
  P.cv = $('canvas', pop); P.ctx = P.cv.getContext('2d'); P.ui = '';
  $('#seek').max = P.n;
  $('.ticks').innerHTML = Array.from({ length: P.n + 1 }, (_, j) => `<i style="left:calc(9px + (100% - 18px)*${j / P.n})"></i>`).join('');
  scr.innerHTML = f2l
    ? `<p class="hint">${pinned < 0 ? `Đang ghim ở mặt ${isT(c) ? 'đỏ' : side === 'L' ? 'xanh dương' : 'xanh lá'}. Bấm ${I.pin} để đổi.` : `Bấm ${I.pin} để chọn công thức hiện ngoài danh sách.`}</p><div class="ways">${waysAt(c).map((_, i) => `<div class="wr">${i === w ? `<div class="way sel">${tokens(P.v, true)}</div>` : `<button class="way" data-way="${i}">${tokens(variantAt(c, i))}</button>`}<button class="pin" data-pin="${i}" aria-pressed="${i === pinned}" aria-label="Hiện cách ${i + 1} ngoài danh sách" title="${i === pinned ? 'Đang hiện ngoài danh sách' : 'Hiện ngoài danh sách'}">${I.pin}</button></div>`).join('')}</div>`
    : tokens(P.v, true) + `<div class="steps">${P.v.moves.map((m, j) => `<button data-step="${j}"><b>${show(m.s)}</b><span>${say(m)}</span></button>`).join('')}</div>`;
  scr.scrollTop = top; paint();
}
const sizeRO = new ResizeObserver(() => P && paint());
function paint() {
  if (!P?.cv) return;
  const { cv, ctx, n } = P, dpr = devicePixelRatio || 1;
  const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const i = Math.min(n - 1, Math.floor(P.t)), f = P.t - i;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
  const k = Math.min(w / 6.2, h / 5.9);
  ctx.setTransform(k, 0, 0, k, w / 2, h / 2 - k * .05); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(4,14,54,.28)'; ctx.beginPath(); ctx.ellipse(0, 2.42, 2.1, .3, 0, 0, 7); ctx.fill();
  for (const p of scene(P.states[i], { yaw: P.yaw, pitch: P.pitch, move: P.v.moves[i], t: ease(f) })) {
    ctx.beginPath(); p.pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = p.fill; ctx.fill(); if (!p.sticker) { ctx.lineWidth = .03; ctx.stroke(); }
  }
  const sk = $('#seek'), pct = P.t / n; sk.value = P.t; sk.style.setProperty('--p', `calc(9px + (100% - 18px)*${pct})`);
  const end = P.t >= n - 1e-6, start = P.t < 1e-6, ui = [i, end, start, P.playing].join();
  if (ui === P.ui) return; P.ui = ui;
  const m = P.v.moves[i];
  $('.now b').textContent = start || end ? '' : show(m.s); $('.now b').hidden = start || end;
  $('.now span').textContent = start ? 'Bấm phát để xem cách xoay' : end ? 'Hoàn thành' : say(m);
  $('.count span').textContent = `Bước ${end ? n : start ? 0 : i + 1}/${n}`;
  $('.play').innerHTML = P.playing ? I.pause : I.play; $('.play').setAttribute('aria-label', P.playing ? 'Tạm dừng' : 'Phát');
  for (const q of ['button.k', '.steps button']) document.querySelectorAll(q).forEach((b, j) => { b.classList.toggle('done', end || (!start && j < i)); b.classList.toggle('on', !start && !end && j === i); });
  if (P.playing) $('button.k.on')?.scrollIntoView({ block: 'nearest' });
}
function tick(now) {
  if (!P) return raf = 0;
  const dt = Math.max(0, Math.min(100, now - P.last)); P.last = now;
  if (P.playing) {
    const i = Math.min(P.n - 1, Math.floor(P.t + 1e-9)), goal = P.stop ?? P.n;
    P.t = Math.min(goal, i + 1, P.t + dt * speed / len(P.v.moves[i]));
    if (P.t >= goal) {
      if (P.stop == null && loop) { P.wait = (P.wait || 0) + dt; if (P.wait > 900) { P.t = 0; P.wait = 0; } }
      else { P.playing = false; P.stop = null; }
    }
  }
  if (P.home) {
    const a = 1 - Math.exp(-dt / 110); P.y0 = homeYaw(P.c); let dy = P.y0 - P.yaw; dy -= Math.round(dy / 2 / Math.PI) * 2 * Math.PI;
    P.yaw += dy * a; P.pitch += (PITCH - P.pitch) * a;
    if (Math.abs(dy) + Math.abs(PITCH - P.pitch) < .002) { P.yaw = P.y0; P.pitch = PITCH; P.home = false; }
  }
  paint();
  raf = P.playing || P.home ? requestAnimationFrame(tick) : 0;
}
const run = () => { P.last = performance.now(); if (!raf) raf = requestAnimationFrame(tick); };
const act = {
  play() { if (P.playing) { P.playing = false; P.stop = null; paint(); return; } if (P.t >= P.n) P.t = 0; P.stop = null; P.wait = 0; P.playing = true; run(); },
  next() { if (P.t >= P.n) return; P.stop = Math.floor(P.t + 1e-6) + 1; P.playing = true; run(); },
  prev() { P.playing = false; P.stop = null; P.t = Math.max(0, Math.ceil(P.t - 1e-6) - 1); paint(); },
  restart() { P.t = 0; P.stop = null; P.wait = 0; P.playing = true; run(); },
  loop(b) { loop = !loop; store.set('loop', loop); b.setAttribute('aria-pressed', loop); },
  view(b) { P.home = true; b.hidden = true; run(); },
  close() { location.hash = P ? P.c.set : 'f2l'; },
  copy(b) { const s = $('span', b), done = t => { s.textContent = t; setTimeout(() => s.textContent = 'Chép', 1600); };
    Promise.resolve().then(() => native.copy.postMessage(P.v.moves.map(m => m.s).join(' '))).then(() => done('Đã chép'), () => done('Lỗi')); }
};

/* ----- điều hướng: danh sách luôn nằm dưới, trường hợp mở trong popup ----- */
let page = '', stale = false;
function route() {
  const h = location.hash.slice(1) || 'f2l', [k, id] = h.split('-');
  const set = k === 'timer' || SETS[k] ? k : 'f2l', c = id != null && CASES[set]?.find(c => slug(c) === h);
  view = null;
  if (page !== set || (stale && !c)) {
    if (page !== set) { filter = -1; dir = ''; Timer.leave(); }
    page = set; stale = false; set === 'timer' ? Timer.view(main) : listView(set); drawNav(set);
  }
  if (c) { pop.classList.remove('out'); popupView(c); if (!pop.open) pop.showModal(); pop.focus(); }
  else { P = null; sizeRO.disconnect(); closePop(pop); }
}
function closePop(d) {
  if (!d.open || d.classList.contains('out')) return;
  d.classList.add('out'); setTimeout(() => { if (d.classList.contains('out')) { d.classList.remove('out'); d.close(); d.style.cssText = ''; } }, phone.matches && d === pop ? 300 : 220);
}
pop.addEventListener('cancel', e => { e.preventDefault(); act.close(); });
/* iPhone: kéo phần đầu tấm xuống để đóng */
let pull = null;
pop.addEventListener('pointerdown', e => { if (phone.matches && e.target.closest('.bar') && !e.target.closest('button')) { pull = { y: e.clientY, d: 0, t: e.timeStamp }; pop.setPointerCapture(e.pointerId); pop.style.transition = 'none'; } });
pop.addEventListener('pointermove', e => { if (pull) { pull.d = Math.max(0, e.clientY - pull.y); pop.style.transform = `translateY(${pull.d}px)`; } });
for (const n of ['pointerup', 'pointercancel']) pop.addEventListener(n, e => {
  if (!pull) return; const { d, t } = pull; pull = null; pop.style.transition = 'transform .3s ease-in-out';
  const go = n === 'pointerup' && (d > 120 || (d > 30 && d / (e.timeStamp - t) > .6));
  pop.style.transform = go ? 'translateY(100%)' : 'translateY(0)'; if (go) act.close();
});
let downOn = null;
pop.addEventListener('pointerdown', e => downOn = e.target);
pop.addEventListener('click', e => { if (e.target === pop && downOn === pop) act.close(); });
/* Đổi khe hoặc đổi mặt phía trước: vẽ lại đúng chỗ đang xem */
function reseat() {
  if (!P) return listView(page);
  stale = true; load(P.c); $('.reset').hidden = true;
  $('.segs', pop).outerHTML = viewSeg(P.c); $('.bar p', pop).textContent = groupOf(P.c); $('.lbl h2', pop).textContent = `${waysAt(P.c).length} cách làm`;
  $('.scr', pop).scrollTop = 0; bind();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.go) { if (d.at) { side = d.at; store.set('side', side); } location.hash = d.go; }
  else if (d.filter) { filter = +d.filter; scrolls[page] = 0; listView(page); }
  else if ('dir' in d) { dir = dir === d.dir ? '' : d.dir; scrolls[page] = Math.min($('.list').scrollTop, pinAt()); listView(page); $('.list').classList.add('still'); }
  else if (d.act && P) act[d.act](b);
  else if (d.side) {
    side = d.side; store.set('side', side);
    reseat();
  }
  else if (d.turned) { view.turned = d.turned === '1'; reseat(); }
  else if (d.way) { chosen[wayKey(P.c)] = +d.way; store.set('ways', chosen); load(P.c, P.yaw); bind(); act.play(); }
  else if (d.pin) {
    const k = wayKey(P.c), i = +d.pin; pins[k] = i; store.set('pins', pins); faces[slug(P.c)] = isT(P.c); store.set('faces', faces); stale = true;
    if (wayOf(P.c) !== i) { chosen[k] = i; store.set('ways', chosen); load(P.c, P.yaw); }
    bind(); $(`[data-pin="${i}"]`, pop).focus({ preventScroll: true });
  }
  else if (d.speed) { speed = +d.speed; store.set('speed', speed); document.querySelectorAll('[data-speed]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (d.step) { P.t = +d.step; P.stop = P.t + 1; P.playing = true; run(); }
  else if (d.stat) { prog[slug(P.c)] = +d.stat; store.set('progress', prog); stale = true; pop.querySelectorAll('[data-stat]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawNav(P.c.set); }
});
addEventListener('keydown', e => {
  if (!P || e.metaKey || e.ctrlKey || e.altKey) return;
  const f = { ' ': 'play', ArrowRight: 'next', ArrowLeft: 'prev' }[e.key]; if (!f) return;
  if (e.key === ' ' && e.target.closest?.('button:focus-visible')) return;
  e.preventDefault(); act[f]();
});
Update.init({ $, I, ic, closePop });
Timer.init({ $, phone, store, show, I, closePop, drawNav: () => page === 'timer' && drawNav('timer') });
addEventListener('hashchange', route); route();
}
