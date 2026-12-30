/* Bấm giờ kiểu csTimer: xáo khối, giữ phím cách để chuẩn bị, thả ra để chạy, bấm phím bất kỳ để dừng. */
const Timer = (() => {
  let X, root = null, el = {}, solves = [], scr = [], pos = 0, inspect = false;
  let st = 'idle', t0 = 0, raf = 0, arm = 0, lock = false, insT = 0, armed = false, extra = 0;
  /* ---- số liệu ---- */
  const val = s => s.p === 'dnf' ? Infinity : s.t + (s.p === '+2' ? 2000 : 0);
  const fmt = ms => { if (ms == null) return '–'; if (ms === Infinity) return 'DNF';
    const c = Math.floor(ms / 10), m = Math.floor(c / 6000), s = Math.floor(c % 6000 / 100), h = String(c % 100).padStart(2, '0');
    return (m ? m + ':' + String(s).padStart(2, '0') : s) + '.' + h; };
  function avg(end, n) {                       // trung bình n lượt, kết thúc ở lượt thứ end
    if (end < n) return null;
    const v = solves.slice(end - n, end).map(val).sort((a, b) => a - b), k = n < 5 ? 0 : Math.ceil(n * .05);
    const m = v.slice(k, n - k); return m.includes(Infinity) ? Infinity : m.reduce((a, b) => a + b, 0) / m.length;
  }
  const best = n => { let b = null; for (let i = n; i <= solves.length; i++) { const a = n === 1 ? val(solves[i - 1]) : avg(i, n); if (a != null && (b == null || a < b)) b = a; } return b; };
  /* ---- xáo khối ---- */
  function scramble() {
    const ax = { R: 0, L: 0, U: 1, D: 1, F: 2, B: 2 }, out = [];
    while (out.length < 20) {
      const f = 'RLUDFB'[Math.random() * 6 | 0], a = out.at(-1)?.[0], b = out.at(-2)?.[0];
      if (f === a || (ax[f] === ax[a] && ax[a] === ax[b])) continue;
      out.push(f + ['', "'", '2'][Math.random() * 3 | 0]);
    }
    return out.join(' ');
  }
  function net(alg) {                          // hình trải khối sau khi xáo: trắng trên, xanh lá trước
    let s = solved(); for (const m of alg.split(' ')) s = turn(s, parseMove(m));
    const col = { U: 'D', D: 'U', F: 'R', B: 'L', R: 'F', L: 'B' };
    const at = { U: [3, 0, p => [p[0], p[2]]], L: [0, 3, p => [p[2], -p[1]]], F: [3, 3, p => [p[0], -p[1]]], R: [6, 3, p => [-p[2], -p[1]]], B: [9, 3, p => [-p[0], -p[1]]], D: [3, 6, p => [p[0], -p[2]]] };
    return '<svg viewBox="-.1 -.1 12.8 9.6" role="img" aria-label="Khối sau khi xáo">' + s.map(q => {
      const f = Object.keys(FACES).find(k => key(FACES[k]) === key(q.n)), [x, y, g] = at[f], [i, j] = g(q.p);
      return `<rect x="${x + x / 3 * .15 + i + 1.04}" y="${y + y / 3 * .15 + j + 1.04}" width=".92" height=".92" rx=".14" fill="rgb(${COLORS[col[q.c]]})"/>`;
    }).join('') + '</svg>';
  }
  const save = () => X.store.set('solves', solves);
  /* ---- vẽ ---- */
  function view(main) {
    main.innerHTML = `<div class="view timer"><div class="tf"><div class="top"><div class="scram"></div><div class="tb"><button data-t="prev">Trước</button><button data-t="next">Xáo mới</button><button data-t="insp" aria-pressed="${inspect}">Quan sát 15 giây</button></div></div>
     <div class="big"><b></b><span></span></div><div class="low"><div class="tip"></div><div class="net"></div></div></div>
     <div class="side"><div class="box st"></div><div class="box log"></div></div></div>`;
    root = main.firstElementChild; const q = s => root.querySelector(s);
    el = { tf: q('.tf'), sc: q('.scram'), b: q('.big b'), sub: q('.big span'), tip: q('.tip'), net: q('.net'), st: q('.st'), log: q('.log') };
    el.tf.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; el.tf.setPointerCapture(e.pointerId); press(); });
    for (const n of ['pointerup', 'pointercancel']) el.tf.addEventListener(n, release);
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; if (e.detail) b.blur(); const d = b.dataset;
      if (d.t === 'prev') { if (pos) pos--; drawScr(); }
      else if (d.t === 'next') { pos++; drawScr(); }
      else if (d.t === 'insp') { inspect = !inspect; X.store.set('inspect', inspect); b.setAttribute('aria-pressed', inspect); }
      else if (d.i) open(+d.i);
    });
    st = 'idle'; lock = false; drawScr(); drawStats(); idle();
  }
  function drawScr() {
    while (scr.length <= pos) scr.push(scramble());
    el.sc.textContent = scr[pos].replaceAll("'", '′'); el.net.innerHTML = net(scr[pos]);
    root.querySelector('[data-t=prev]').disabled = !pos;
  }
  function idle() {
    const s = solves.at(-1), n = solves.length; el.tf.className = 'tf';
    el.b.textContent = s ? fmt(val(s)) + (s.p === '+2' ? '+' : '') : '0.00';
    el.sub.textContent = `ao5 ${fmt(avg(n, 5))}   ·   ao12 ${fmt(avg(n, 12))}`;
    el.tip.innerHTML = X.phone.matches ? 'Chạm giữ rồi thả để chạy.<br>Chạm bất kỳ đâu để dừng.' : 'Giữ phím cách (hoặc giữ chuột) rồi thả để chạy.<br>Bấm phím bất kỳ để dừng.';
  }
  function drawStats() {
    const n = solves.length, ok = solves.map(val).filter(isFinite), top = best(1);
    el.st.innerHTML = `<header><h2>Thống kê</h2><span>Trung bình ${fmt(ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : null)}</span></header>
     <div class="tr th"><span></span><span>Hiện tại</span><span>Tốt nhất</span></div>` +
      [['Một lượt', 1], ['mo3', 3], ['ao5', 5], ['ao12', 12], ['ao100', 100]].map(([l, k]) => `<div class="tr"><span>${l}</span><span>${fmt(k === 1 ? (n ? val(solves[n - 1]) : null) : avg(n, k))}</span><b>${fmt(best(k))}</b></div>`).join('');
    el.log.innerHTML = `<header><h2>Các lượt giải</h2><span>${n} lượt</span></header><div class="tr th"><span>#</span><span>Thời gian</span><span>ao5</span><span>ao12</span></div><div class="rows">${n ? solves.map((s, i) => `<button class="tr${val(s) === top && isFinite(top) ? ' best' : ''}" data-i="${i}"><span>${i + 1}</span><b>${fmt(val(s))}${s.p === '+2' ? '+' : ''}</b><span>${fmt(avg(i + 1, 5))}</span><span>${fmt(avg(i + 1, 12))}</span></button>`).reverse().join('') : '<p>Chưa có lượt nào.</p>'}</div>`;
    X.drawNav();
  }
  /* ---- chạy ---- */
  const secs = ms => (ms / 1000 | 0);
  function loopT() {
    const now = performance.now();
    if (st === 'run') el.b.textContent = fmt(now - t0);
    else if (insT) {
      const p = now - insT; el.b.textContent = p < 15000 ? 15 - secs(p) : p < 17000 ? '+2' : 'DNF';
      el.sub.textContent = p < 15000 ? 'Đang quan sát' : 'Quá giờ quan sát';
    }
    raf = st === 'run' || insT ? requestAnimationFrame(loopT) : 0;
  }
  const spin = () => { cancelAnimationFrame(raf); loopT(); };
  function press() {
    if (st === 'run') return stop();
    if (lock || st === 'hold') return;
    if (inspect && !insT) { st = 'pre'; return; }
    st = 'hold'; armed = false; el.tf.className = 'tf hold' + (insT ? ' insp' : '');
    if (!insT) { el.b.textContent = '0.00'; el.sub.textContent = 'Giữ thêm chút nữa'; }
    arm = setTimeout(() => { armed = true; el.tf.className = 'tf ready' + (insT ? ' insp' : ''); if (!insT) el.sub.textContent = 'Thả ra để bắt đầu'; }, 350);
  }
  function release() {
    if (lock) { lock = false; return; }
    if (st === 'pre') { st = 'insp'; insT = performance.now(); el.tf.className = 'tf insp'; return spin(); }
    if (st !== 'hold') return;
    clearTimeout(arm);
    if (!armed) { st = insT ? 'insp' : 'idle'; if (insT) el.tf.className = 'tf insp'; else idle(); return; }
    const p = insT ? performance.now() - insT : 0; extra = p > 17000 ? 'dnf' : p > 15000 ? '+2' : '';
    insT = 0; st = 'run'; t0 = performance.now(); el.tf.className = 'tf run'; el.sub.textContent = ''; spin();
  }
  function stop() {
    const t = performance.now() - t0; st = 'idle'; lock = true; cancelAnimationFrame(raf); raf = 0;
    solves.push({ t: Math.floor(t / 10) * 10, p: extra, s: scr[pos] }); save(); pos++; drawScr(); drawStats(); idle();
  }
  function leave() { if (!root) return; X.closePop(X.$('#solve')); clearTimeout(arm); cancelAnimationFrame(raf); raf = 0; insT = 0; st = 'idle'; lock = false; root = null; }
  /* ---- popup một lượt giải ---- */
  function open(i) {
    const s = solves[i], d = X.$('#solve');
    d.classList.remove('out');
    d.innerHTML = `<header><h2>Lượt ${i + 1}</h2><button class="btn sq" data-x aria-label="Đóng">${X.I.x}</button></header><div class="v">${fmt(val(s))}${s.p === '+2' ? '+' : ''}</div>
     <div><small>Công thức xáo</small><div class="sc">${s.s.replaceAll("'", '′')}</div></div>
     <div class="seg">${[['', 'Hợp lệ'], ['+2', '+2 giây'], ['dnf', 'DNF']].map(([p, l]) => `<button data-p="${p}" aria-pressed="${s.p === p}">${l}</button>`).join('')}</div><div class="seg two"><button data-again>Xáo lại công thức này</button><button data-del>Xoá lượt này</button></div>`;
    d.onclick = e => {
      const b = e.target.closest('button');
      if (e.target === d || (b && 'x' in b.dataset)) return X.closePop(d);
      if (!b) return;
      if ('p' in b.dataset) { s.p = b.dataset.p; save(); drawStats(); idle(); open(i); }
      else if ('again' in b.dataset) { scr[pos] = s.s; drawScr(); X.closePop(d); }
      else if ('del' in b.dataset) { solves.splice(i, 1); save(); drawStats(); idle(); X.closePop(d); }
    };
    d.oncancel = e => { e.preventDefault(); X.closePop(d); };
    if (!d.open) d.showModal(); d.focus();
  }
  /* iPhone: đang chạy thì chạm chỗ nào cũng dừng, và cú chạm đó không bấm nhầm nút khác */
  let eat = 0;
  addEventListener('pointerdown', e => {
    eat = 0;
    if (!root || st !== 'run' || !X.phone.matches || el.tf.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); stop(); lock = false; eat = performance.now();
  }, true);
  addEventListener('click', e => { if (eat && performance.now() - eat < 1500) { e.preventDefault(); e.stopPropagation(); } eat = 0; }, true);
  addEventListener('keydown', e => {
    if (!root || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (st === 'run') { e.preventDefault(); if (!e.repeat) stop(); return; }
    if (e.key === 'Escape' && insT) { insT = 0; clearTimeout(arm); st = 'idle'; idle(); return; }
    if (e.key !== ' ' || e.target.closest?.('button:focus-visible')) return;
    e.preventDefault(); if (!e.repeat) press();
  });
  addEventListener('keyup', e => { if (!root || document.querySelector('dialog[open]')) return; if (e.key === ' ' || lock) { if (e.key === ' ') e.preventDefault(); release(); } });
  return {
    view, leave,
    init(x) {
      X = x; inspect = x.store.get('inspect', false);
      solves = x.store.get('solves', []);
    },
    summary: () => { const b = best(1); return b == null || !isFinite(b) ? 'Chưa có lượt nào' : 'Tốt nhất ' + fmt(b); }
  };
})();
