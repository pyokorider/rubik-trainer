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
  window.__native = {
    save: { postMessage({ key, json }) { try { localStorage.setItem(PRE + key, json); } catch { failed(); } } },
    copy: { postMessage: text => navigator.clipboard ? navigator.clipboard.writeText(text).catch(() => oldCopy(text)) : oldCopy(text) }
  };
  navigator.storage?.persist?.().catch(() => { });          // xin trình duyệt đừng tự dọn dữ liệu
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
})();
