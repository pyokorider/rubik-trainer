/* Phần thay cho vỏ macOS khi chạy trên web: lưu dữ liệu trong trình duyệt, chép công thức, chạy không cần mạng. */
(() => {
  const PRE = 'rubik-trainer:', saved = {};
  let warned = false;
  const failed = () => { if (!warned) { warned = true; alert('Chưa lưu được dữ liệu. Tiến độ và lượt giải mới có thể mất khi đóng app.'); } };
  function oldCopy(text) {                                   // khi trình duyệt không cho dùng clipboard
    const a = document.createElement('textarea'), box = document.querySelector('dialog[open]') || document.body;
    a.value = text; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;user-select:text;-webkit-user-select:text';
    box.append(a); a.select(); const ok = document.execCommand('copy'); a.remove();
    if (!ok) throw Error('copy');
  }
  try {
    for (const k of Object.keys(localStorage).filter(k => k.startsWith(PRE))) {
      const raw = localStorage.getItem(k);
      try { saved[k.slice(PRE.length)] = JSON.parse(raw); }
      catch { localStorage.setItem('hong-' + Date.now() + ':' + k, raw); localStorage.removeItem(k); }   // giữ lại bản hỏng
    }
  } catch { }
  window.__saved = saved;
  /* Cập nhật: so phiên bản với version.json trên trang, tải bản mới vào máy rồi mở lại trang */
  const BAN = window.__version = '1.2', VUA = 'rubik-vua-cap-nhat', cho = ms => new Promise(r => setTimeout(r, ms)), bao = s => window.__update?.(s);
  const moiHon = (a, b) => a.localeCompare(b, 'en', { numeric: true }) > 0;
  let moi = '';
  const hoi = (sw, m) => Promise.race([new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = e => r(e.data); sw.postMessage(m, [c.port2]); }), cho(5000).then(() => '')]);
  async function kiemTra() {
    try {
      const r = await fetch('version.json?' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw Error(r.status);
      const ds = (await r.json()).filter(v => moiHon(v.version, BAN));
      if (!ds.length) return bao({ state: 'latest' });
      moi = ds[0].version; bao({ state: 'available', version: moi, date: ds[0].date, items: ds.flatMap(v => v.items) });
    } catch { bao({ state: 'failed', text: 'Chưa kết nối được. Xem lại mạng rồi thử lại.' }); }
  }
  async function cai() {
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) {
        bao({ state: 'installing', progress: 20, text: 'Đang tải bản mới' }); await reg.update();
        for (let i = 0; ; i++) {                                   // chờ bản mới tải đủ file
          if (reg.active && !reg.installing && !reg.waiting && !moiHon(moi, await hoi(reg.active, 'ban') || '0')) break;
          if (i > 60) return bao({ state: 'failed', text: 'Bản mới chưa sẵn sàng. Thử lại sau ít phút.' });
          await cho(500); bao({ state: 'installing', progress: Math.min(85, 25 + i * 6), text: 'Đang tải bản mới' });
        }
        if (!await hoi(reg.active, 'doi')) throw Error('doi');
      }
      try { localStorage.setItem(VUA, moi); } catch { }
      bao({ state: 'installing', progress: 100, text: 'Đang mở lại app' }); await cho(600); location.reload();
    } catch { bao({ state: 'failed', text: 'Chưa tải được bản mới. Xem lại mạng rồi thử lại.' }); }
  }
  function lenh(m) {
    if (m === 'install') return cai();
    let vua; if (m === 'auto') try { vua = localStorage.getItem(VUA); localStorage.removeItem(VUA); } catch { }
    vua && vua === BAN ? bao({ state: 'done' }) : kiemTra();
  }
  window.__native = {
    save: { postMessage({ key, json }) { try { localStorage.setItem(PRE + key, json); } catch { failed(); } } },
    copy: { postMessage: text => navigator.clipboard ? navigator.clipboard.writeText(text).catch(() => oldCopy(text)) : oldCopy(text) },
    update: { postMessage: lenh }
  };
  navigator.storage?.persist?.().catch(() => { });          // xin trình duyệt đừng tự dọn dữ liệu
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
})();
