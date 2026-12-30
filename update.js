/* Kiểm tra và cài bản mới. Phần tải và cài do vỏ làm (Mac: Swift; iPhone: webapp.js); ở đây chỉ hiện trạng thái vỏ gửi về qua window.__update. */
const Update = (() => {
  let $, I, ic, closePop, s = { state: 'idle' }, at = null, icon = '';
  const native = () => (window.__native || window.webkit?.messageHandlers)?.update;
  const ver = () => window.__version || '';
  const isNew = () => s.state === 'available' || s.state === 'installing';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const luc = () => at ? ` · kiểm tra lúc ${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}` : '';
  /* Nút tròn ở góc trên danh sách, chỉ hiện trên iPhone */
  const button = () => native() ? `<button class="vb" data-upd aria-label="${isNew() ? 'Có bản mới' : 'Kiểm tra cập nhật'}">${icon}<i class="new"${isNew() ? '' : ' hidden'}></i></button>` : '';
  function badge() {
    const b = $('.ver'); b.hidden = !native();
    b.innerHTML = `${icon}<span><b>${isNew() ? `Có bản mới ${esc(s.version || '')}` : 'Kiểm tra cập nhật'}</b><small>Phiên bản ${esc(ver())}</small></span><i class="new"${isNew() ? '' : ' hidden'}></i>`;
    const v = $('.vb'); if (v) v.outerHTML = button();
  }
  const VIEW = {
    checking: () => ['Đang kiểm tra', 'Tìm bản mới trên GitHub…', '<div class="prog wait"><i></i></div>'],
    latest: () => ['Đang dùng bản mới nhất', `Phiên bản ${esc(ver())}${luc()}`, '<button class="btn" data-uact="check">Kiểm tra lại</button>'],
    done: () => [`Đã cập nhật lên ${esc(ver())}`, 'Ghim và tiến độ vẫn giữ nguyên.', '<button class="btn main" data-uact="close">Xong</button>'],
    failed: () => [s.installing ? 'Chưa cài được bản mới' : 'Chưa kiểm tra được', esc(s.text || ''), '<button class="btn main" data-uact="check">Thử lại</button>'],
    available: () => [`Có bản mới ${esc(s.version)}`, `Bạn đang dùng bản ${esc(ver())}`, `${s.items?.length ? `<ul tabindex="0" aria-label="Thay đổi">${s.items.map(t => `<li><span>${esc(t)}</span></li>`).join('')}</ul>` : ''}<div class="two"><button class="btn" data-uact="close">Để sau</button><button class="btn main" data-uact="install">Cập nhật ngay</button></div>`],
    installing: () => [`Đang cập nhật lên ${esc(s.version || '')}`, `${esc(s.text || 'Đang tải bản mới')}…`, `<div class="prog"><i style="--w:${+s.progress || 0}%"></i></div>`]
  };
  function draw() {
    const d = $('#upd'); if (!VIEW[s.state]) return;
    const [title, line, body] = VIEW[s.state](), bar = $('.prog:not(.wait) i', d);
    if (s.state === 'installing' && bar) { $('p', d).textContent = line; bar.style.setProperty('--w', s.progress + '%'); return; }   // thanh chạy mượt, không vẽ lại
    d.innerHTML = `<header><div><h2>${title}</h2><p>${line}</p></div>${s.state === 'installing' ? '' : `<button class="btn sq" data-uact="close" aria-label="Đóng">${I.x}</button>`}</header>${body}`;
    if (d.open) d.focus();
  }
  function open() { const d = $('#upd'); d.classList.remove('out'); if (!d.open) d.showModal(); d.focus(); }
  function check() { s = { state: 'checking' }; draw(); native().postMessage('check'); }
  function init(o) {
    ({ $, I, ic, closePop } = o); icon = ic('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>'); badge(); if (!native()) return;
    window.__update = n => {
      const quiet = s.state === 'idle';
      if (n.state === 'installing') n = { ...s, ...n };
      if (quiet && !['available', 'done'].includes(n.state)) return;                       // tự kiểm tra lúc mở app: không có gì mới thì im lặng
      if (n.state === 'latest' || n.state === 'available') at = new Date();
      if (n.state === 'failed') n.installing = s.state === 'installing';
      s = n; badge(); draw(); if (n.state === 'done') open();
    };
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-upd],[data-uact]'), d = $('#upd');
      if (!b) { if (e.target === d && s.state !== 'installing') closePop(d); return; }
      if ('upd' in b.dataset) { if (isNew()) draw(); else if (s.state !== 'checking') check(); open(); return; }
      if (b.dataset.uact === 'close') closePop(d);
      else if (b.dataset.uact === 'check') check();
      else { s = { ...s, state: 'installing', progress: 0, text: 'Đang tải bản mới' }; draw(); native().postMessage('install'); }
    });
    $('#upd').addEventListener('cancel', e => { e.preventDefault(); if (s.state !== 'installing') closePop($('#upd')); });
    native().postMessage('auto');
  }
  return { init, button };
})();
