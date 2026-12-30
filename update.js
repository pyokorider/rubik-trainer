/* Kiểm tra và cài bản mới. Phần tải và cài do vỏ làm (Mac: Swift; iPhone: webapp.js); ở đây chỉ hiện trạng thái vỏ gửi về qua window.__update. */
const Update = (() => {
  let $, I, ic, closePop, s = { state: 'idle' }, at = null, icon = '';
  /* Ô GitHub token: chỉ có trên Mac (vỏ Swift đặt __coToken); iPhone cập nhật từ trang web nên không cần */
  let tok = window.__coToken ? { state: 'none', text: 'Chưa có token' } : null, val = '', show = false, edit = false, help = false;
  const lenhTok = (token, text = '') => native().postMessage({ token, text });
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
    token: () => ['Kiểm tra cập nhật', tok?.state === 'ok' ? `Phiên bản ${esc(ver())}` : 'Cần GitHub token để kiểm tra', tok?.state === 'ok' ? '<button class="btn" data-uact="check">Kiểm tra cập nhật</button>' : ''],
    checking: () => ['Đang kiểm tra', 'Tìm bản mới trên GitHub…', '<div class="prog wait"><i></i></div>'],
    latest: () => ['Đang dùng bản mới nhất', `Phiên bản ${esc(ver())}${luc()}`, '<button class="btn" data-uact="check">Kiểm tra lại</button>'],
    done: () => [`Đã cập nhật lên ${esc(ver())}`, 'Ghim và tiến độ vẫn giữ nguyên.', '<button class="btn main" data-uact="close">Xong</button>'],
    failed: () => [s.installing ? 'Chưa cài được bản mới' : 'Chưa kiểm tra được', esc(s.text || ''), '<button class="btn main" data-uact="check">Thử lại</button>'],
    available: () => [`Có bản mới ${esc(s.version)}`, `Bạn đang dùng bản ${esc(ver())}`, `${s.items?.length ? `<ul tabindex="0" aria-label="Thay đổi">${s.items.map(t => `<li><span>${esc(t)}</span></li>`).join('')}</ul>` : ''}<div class="two"><button class="btn" data-uact="close">Để sau</button><button class="btn main" data-uact="install">Cập nhật ngay</button></div>`],
    installing: () => [`Đang cập nhật lên ${esc(s.version || '')}`, `${esc(s.text || 'Đang tải bản mới')}…`, `<div class="prog"><i style="--w:${+s.progress || 0}%"></i></div>`]
  };
  function tokBox() {
    if (!tok || s.state === 'installing') return '';
    const ok = tok.state === 'ok', off = tok.state === 'checking' ? ' disabled' : '';
    const st = `<div class="tst${ok ? ' ok' : tok.failed ? ' bad' : ''}"><i></i><span>${esc(tok.text)}</span></div>`;
    return `<section class="tok"><h3>GitHub token</h3>` + (ok && !edit
      ? `<div class="trow">${st}<button class="btn sm" data-tok="edit">Đổi token</button><button class="btn sm" data-tok="remove">Xoá</button></div><p>Token nằm trong Keychain của máy này.</p>`
      : `<div class="tf"><input id="tIn" type="${show ? 'text' : 'password'}" aria-label="GitHub token" placeholder="github_pat_…" autocomplete="off" spellcheck="false"${off}><button data-tok="show">${show ? 'Ẩn' : 'Hiện'}</button></div>
        <div class="two"><button class="btn sm" data-tok="paste"${off}>Dán</button><button class="btn sm main" data-tok="save"${off || (val ? '' : ' disabled')}>Lưu</button></div>
        ${ok ? '' : st}<p>Bản cài nằm trong kho riêng tư nên cần token chỉ đọc.</p>
        <div class="tl"><button data-tok="page">Tạo token →</button><button data-tok="help">${help ? 'Ẩn hướng dẫn' : 'Xem hướng dẫn'}</button></div>
        <div class="th${help ? ' on' : ''}"><ol><li>Bấm <b>Tạo token</b>, GitHub mở trong trình duyệt.</li><li>Repository access: chọn <b>Only select repositories</b> và kho của từng app.</li><li>Permissions: thêm <b>Contents</b>, để <b>Read-only</b>.</li><li>Bấm <b>Generate token</b>, chép rồi dán vào ô trên.</li></ol></div>`) + '</section>';
  }
  function tokEvents() {
    const i = $('#tIn'); if (!i) return;
    i.value = val; i.oninput = () => { val = i.value.trim(); $('[data-tok=save]').disabled = !val; };
    i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && val) lenhTok('save', val); };
  }
  function tokClick(b) {
    const w = b.dataset.tok;
    if (w === 'show') { show = !show; draw(); } else if (w === 'edit') { edit = true; draw(); }
    else if (w === 'help') { help = !help; $('.th').classList.toggle('on', help); b.textContent = help ? 'Ẩn hướng dẫn' : 'Xem hướng dẫn'; }
    else lenhTok(w, w === 'save' ? val : '');
  }
  function draw() {
    const d = $('#upd'); if (!VIEW[s.state]) return;
    const [title, line, body] = VIEW[s.state](), bar = $('.prog:not(.wait) i', d);
    if (s.state === 'installing' && bar) { $('p', d).textContent = line; bar.style.setProperty('--w', s.progress + '%'); return; }   // thanh chạy mượt, không vẽ lại
    d.innerHTML = `<header><div><h2>${title}</h2><p>${line}</p></div>${s.state === 'installing' ? '' : `<button class="btn sq" data-uact="close" aria-label="Đóng">${I.x}</button>`}</header>${body}${tokBox()}`; tokEvents();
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
    if (tok) window.__token = n => {
      if ('paste' in n) val = n.paste; else { tok = n; if (n.state === 'ok') { val = ''; show = edit = help = false; } }
      if (n.state && n.state !== 'ok' && ['latest', 'failed', 'idle'].includes(s.state)) s = { state: 'token' };
      if (VIEW[s.state]) draw();
    };
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-tok]'); if (t) return tokClick(t);
      const b = e.target.closest('[data-upd],[data-uact]'), d = $('#upd');
      if (!b) { if (e.target === d && s.state !== 'installing') closePop(d); return; }
      if ('upd' in b.dataset) { if (isNew()) draw(); else if (tok && tok.state !== 'ok') { s = { state: 'token' }; draw(); } else if (s.state !== 'checking') check(); if (tok) lenhTok('reload'); open(); return; }
      if (b.dataset.uact === 'close') closePop(d);
      else if (b.dataset.uact === 'check') check();
      else { s = { ...s, state: 'installing', progress: 0, text: 'Đang tải bản mới' }; draw(); native().postMessage('install'); }
    });
    $('#upd').addEventListener('cancel', e => { e.preventDefault(); if (s.state !== 'installing') closePop($('#upd')); });
    if (tok) lenhTok('reload');
    native().postMessage('auto');
  }
  return { init, button };
})();
