/* ui.js — ikon, komponen, grafik SVG, utilitas. Tanpa dependensi. */
(function () {
  const ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    idcard: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c.5-1.5 1.7-2 3-2s2.5.5 3 2M14 10h5M14 14h4"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-9"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4.5a3.5 3.5 0 0 1 0 7M22 20c0-3-2-5-5-5.7"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="8" y="8" width="3" height="3"/><rect x="13" y="8" width="3" height="3"/><rect x="8" y="13" width="3" height="3"/><path d="M13 13h3v3"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
    download: '<path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    upload: '<path d="M12 15V3m0 0L8 7m4-4 4 4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    send: '<path d="m22 2-11 11M22 2l-7 20-4-9-9-4z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.1"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    checks: '<path d="m2 13 4 4 8-9M12 15l2 2 8-9"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 1h6a2 2 0 0 0 2-1l1-13M9 7V4h6v3"/>',
    pencil: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m14 6 4 4"/>',
    down: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    book: '<path d="M2 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H2zM22 5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v15a2 2 0 0 1 2-2h8z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M14 9l2 2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    phone: '<path d="M6 3h3l2 5-2 1a11 11 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/>',
    swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h3l8 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M19 9a4 4 0 0 1 0 6"/>',
    cap: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    camera: '<path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    quote: '<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>'
  };
  function icon(n, s, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.info) + '</svg>'; }

  const esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); };
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function debounce(fn, ms) { let t; return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms || 300); }; }
  function html(str) { const t = document.createElement('template'); t.innerHTML = str.trim(); return t.content.firstElementChild; }

  // ---------- tanggal ----------
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const BLN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function tgl(s) { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + BLN[Number(m[2]) - 1] + ' ' + m[1] : (s || '-'); }
  function tglPendek(s) { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + BLN[Number(m[2]) - 1] : (s || ''); }
  function bulanIni() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function opsiBulan(n) { const o = [], d = new Date(); for (let i = 0; i < (n || 12); i++) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); o.push({ v: x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'), t: BLN_P[x.getMonth()] + ' ' + x.getFullYear() }); } return o; }
  function sapaan() { const h = new Date().getHours(); return h < 11 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 18 ? 'Selamat Sore' : 'Selamat Malam'; }
  function inisial(n) { const p = String(n || '?').trim().split(/\s+/); return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); }

  // ---------- komponen ----------
  function chip(status) {
    const s = String(status || '').toLowerCase();
    const k = s === 'hadir' ? 'hadir' : (s === 'sakit' || s === 'izin' || s === 'sakit/izin') ? 'sakitizin' : s === 'alpa' ? 'alpa' : '';
    return '<span class="chip ' + k + '">' + esc(status) + '</span>';
  }
  function pill(text, tone) { return '<span class="pill ' + (tone || '') + '">' + esc(text) + '</span>'; }
  const WARNA = ['#F2457A', '#1B2A4A', '#16A34A', '#CA8A04', '#6D5BD0', '#0E7490'];
  function avatar(nama, fotoId, size) {
    let h = 0; String(nama || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
    return '<span class="avatar" style="--s:' + (size || 36) + 'px;--c:' + WARNA[h % WARNA.length] + '"><span>' + esc(inisial(nama)) + '</span>' + (fotoId ? '<img alt="" hidden data-foto="' + esc(fotoId) + '">' : '') + '</span>';
  }
  function hydrate(root) {
    $$('img[data-foto]', root || document).forEach(function (img) {
      const id = img.getAttribute('data-foto'); img.removeAttribute('data-foto');
      window.API.foto(id).then(function (src) { if (src) { img.src = src; img.hidden = false; } });
    });
  }
  function skeleton(n, cls) { let s = ''; for (let i = 0; i < (n || 3); i++) s += '<div class="skel ' + (cls || '') + '"></div>'; return s; }
  function empty(judul, pesan, cta) { return '<div class="empty"><div class="empty-ic">' + icon('clipboard', 32) + '</div><h3>' + esc(judul) + '</h3><p>' + esc(pesan || '') + '</p>' + (cta || '') + '</div>'; }
  function errorBox(msg, retryId) { return '<div class="empty err"><div class="empty-ic">' + icon('alert', 32) + '</div><h3>Gagal memuat</h3><p>' + esc(msg) + '</p>' + (retryId ? '<button class="btn" id="' + retryId + '">' + icon('refresh', 16) + ' Coba lagi</button>' : '') + '</div>'; }
  function pager(total, page, per) {
    const n = Math.max(1, Math.ceil(total / per)); if (n <= 1) return '';
    const set = {}; [1, 2, 3, n, page - 1, page, page + 1].forEach(function (p) { if (p >= 1 && p <= n) set[p] = 1; });
    const ps = Object.keys(set).map(Number).sort(function (a, b) { return a - b; }); let h = '<div class="pager"><button class="pg" data-p="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>Sebelumnya</button>', last = 0;
    ps.forEach(function (p) { if (last && p - last > 1) h += '<span class="pg-gap">…</span>'; h += '<button class="pg num' + (p === page ? ' on' : '') + '" data-p="' + p + '">' + p + '</button>'; last = p; });
    return h + '<button class="pg" data-p="' + (page + 1) + '"' + (page >= n ? ' disabled' : '') + '>Berikutnya</button></div>';
  }
  function bindPager(root, fn) { $$('.pg[data-p]', root).forEach(function (b) { b.addEventListener('click', function () { if (!b.disabled) fn(Number(b.getAttribute('data-p'))); }); }); }

  // ---------- toast & modal ----------
  function toast(msg, type, ms) {
    let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = html('<div class="toast ' + (type || 'info') + '">' + icon(type === 'error' ? 'alert' : type === 'success' ? 'check' : 'info', 18) + '<span>' + esc(msg) + '</span></div>');
    box.appendChild(t); setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 250); }, ms || (type === 'error' ? 5000 : 3200));
  }
  function modal(o) {
    const back = html('<div class="modal-back"><div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true"><div class="modal-h"><h3>' + esc(o.title || '') + '</h3>' + (o.static ? '' : '<button class="icon-btn m-x" aria-label="Tutup">' + icon('x', 18) + '</button>') + '</div><div class="modal-b"></div><div class="modal-f"></div></div></div>');
    const body = $('.modal-b', back), foot = $('.modal-f', back);
    if (typeof o.body === 'string') body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    const api = { el: back, body: body, close: function () { back.remove(); document.removeEventListener('keydown', esck); if (o.onClose) o.onClose(); }, setBusy: function (b) { $$('button', foot).forEach(function (x) { x.disabled = !!b; }); } };
    const esck = function (e) { if (e.key === 'Escape' && !o.static) api.close(); }; document.addEventListener('keydown', esck);
    (o.buttons || []).forEach(function (b) { const btn = html('<button class="btn ' + (b.cls || '') + '">' + esc(b.label) + '</button>'); btn.addEventListener('click', function () { b.onClick ? b.onClick(api, btn) : api.close(); }); foot.appendChild(btn); });
    if (!o.buttons || !o.buttons.length) foot.remove();
    if (!o.static) { back.addEventListener('mousedown', function (e) { if (e.target === back) api.close(); }); const x = $('.m-x', back); if (x) x.addEventListener('click', api.close); }
    document.body.appendChild(back); const f = $('input,select,textarea,button.primary', body); if (f && o.autofocus !== false) setTimeout(function () { f.focus(); }, 30);
    if (o.onOpen) o.onOpen(api); return api;
  }
  function konfirmasi(pesan, o) {
    o = o || {};
    return new Promise(function (res) {
      modal({ title: o.judul || 'Konfirmasi', size: 'sm', body: '<p class="mut">' + esc(pesan) + '</p>', onClose: function () { res(false); }, buttons: [{ label: 'Batal', onClick: function (m) { res(false); m.el.remove(); } }, { label: o.ok || 'Ya, lanjutkan', cls: o.bahaya ? 'danger' : 'primary', onClick: function (m) { res(true); m.el.remove(); } }] });
    });
  }
  function busy(btn, on, teks) { if (!btn) return; if (on) { btn.dataset.t = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spin"></span> ' + (teks || 'Memproses…'); } else { btn.disabled = false; if (btn.dataset.t) btn.innerHTML = btn.dataset.t; } }

  // ---------- grafik SVG ----------
  function lineChart(o) {
    const W = 600, H = o.height || 220, L = 38, R = 12, T = 12, B = 28, n = o.labels.length;
    if (!n) return '<div class="chart-empty">Belum ada data bulan ini</div>';
    const x = function (i) { return n === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (n - 1); }, y = function (v) { return T + (H - T - B) * (1 - v / 100); };
    let g = '', t;
    [0, 25, 50, 75, 100].forEach(function (v) { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#E5E7EB" stroke-dasharray="3 4"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="ax">' + v + '%</text>'; });
    const step = Math.max(1, Math.ceil(n / 7)); o.labels.forEach(function (l, i) { if (i % step === 0 || i === n - 1) g += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" class="ax">' + esc(l) + '</text>'; });
    o.series.forEach(function (s) {
      const pts = s.values.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ');
      g += '<polyline fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round" points="' + pts + '"/>';
      s.values.forEach(function (v, i) { g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="' + s.color + '"><title>' + esc(o.labels[i]) + ': ' + v + '%</title></circle>'; });
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img" aria-label="' + esc(o.aria || 'Grafik garis') + '">' + g + '</svg>';
  }
  function barChart(o) {
    const W = 600, H = o.height || 220, L = 38, R = 12, T = 12, B = 28, n = o.labels.length;
    if (!n) return '<div class="chart-empty">Belum ada data bulan ini</div>';
    const bw = Math.min(46, (W - L - R) / n * 0.6), y = function (v) { return T + (H - T - B) * (1 - v / 100); };
    let g = ''; [0, 25, 50, 75, 100].forEach(function (v) { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#E5E7EB" stroke-dasharray="3 4"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="ax">' + v + '%</text>'; });
    o.labels.forEach(function (l, i) { const cx = L + (i + 0.5) * (W - L - R) / n, v = o.values[i]; g += '<rect x="' + (cx - bw / 2) + '" y="' + y(v) + '" width="' + bw + '" height="' + (y(0) - y(v)) + '" rx="5" fill="' + (o.color || '#16A34A') + '"><title>' + esc(l) + ': ' + v + '%</title></rect><text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle" class="ax">' + esc(l) + '</text>'; });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img" aria-label="' + esc(o.aria || 'Grafik batang') + '">' + g + '</svg>';
  }
  function donut(persen, o) {
    o = o || {}; const r = 54, c = 2 * Math.PI * r, p = persen == null ? 0 : Math.max(0, Math.min(100, persen));
    return '<div class="donut"><svg viewBox="0 0 140 140" width="' + (o.size || 168) + '" height="' + (o.size || 168) + '" role="img" aria-label="Kehadiran ' + (persen == null ? 'belum ada data' : p + ' persen') + '"><circle cx="70" cy="70" r="' + r + '" fill="none" stroke="#E5E7EB" stroke-width="14"/><circle cx="70" cy="70" r="' + r + '" fill="none" stroke="' + (o.color || '#16A34A') + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + (c * p / 100) + ' ' + c + '" transform="rotate(-90 70 70)"/></svg><div class="donut-t"><b>' + (persen == null ? '–' : p + '%') + '</b><span>' + esc(o.label || 'Hadir') + '</span></div></div>';
  }

  // ---------- berkas ----------
  function unduhBase64(b64, nama, mime) {
    const bin = atob(b64), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    unduhBlob(new Blob([arr], { type: mime || 'application/octet-stream' }), nama);
  }
  function unduhBlob(blob, nama) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  function unduhCsv(nama, header, rows) { const q = function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }; unduhBlob(new Blob(['\uFEFF' + [header].concat(rows).map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }), nama); }
  function parseCsv(text) {
    text = String(text).replace(/^\uFEFF/, ''); const first = text.split(/\r?\n/)[0] || '', d = (first.split(';').length > first.split(',').length) ? ';' : (first.split('\t').length > first.split(',').length ? '\t' : ',');
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true; else if (c === d) { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.join('') !== '') rows.push(row); row = []; } else cur += c;
    }
    row.push(cur); if (row.join('') !== '') rows.push(row);
    return rows;
  }
  function rowsKeObjek(rows, alias) {
    if (!rows || rows.length < 2) return [];
    const norm = function (x) { return String(x).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }, peta = {};
    rows[0].forEach(function (h, i) { const nh = norm(h); Object.keys(alias).forEach(function (k) { if (peta[k] === undefined && (nh === norm(k) || alias[k].indexOf(nh) >= 0)) peta[k] = i; }); });
    return rows.slice(1).filter(function (r) { return r.join('').trim() !== ''; }).map(function (r) { const o = {}; Object.keys(peta).forEach(function (k) { o[k] = String(r[peta[k]] == null ? '' : r[peta[k]]).trim(); }); return o; });
  }
  function csvKeObjek(text, alias) { return rowsKeObjek(parseCsv(text), alias); }
  function bacaBiner(file) { return new Promise(function (res, rej) { const r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsArrayBuffer(file); }); }
  /** Baca berkas Excel (.xlsx) atau CSV -> array objek berkunci nama kanonik (alias header fleksibel). */
  async function bacaTabel(file, alias) {
    const nama = String(file.name || '').toLowerCase();
    if (/\.xls$/.test(nama)) throw new Error('Format .xls (Excel lama) belum didukung. Buka di Excel → Simpan Sebagai → "Excel Workbook (.xlsx)" atau "CSV UTF-8".');
    if (/\.xlsx$/.test(nama)) { if (!window.XlsxLite) throw new Error('Pembaca Excel tidak termuat. Muat ulang halaman.'); return rowsKeObjek((await window.XlsxLite.read(await bacaBiner(file))).rows, alias); }
    return csvKeObjek(await bacaFile(file), alias);
  }
  function unduhXlsx(nama, sheets) { unduhBlob(window.XlsxLite.build(sheets), nama); }
  /** Pemilih format impor Excel/CSV. ikat(root, cb) memanggil cb('xlsx'|'csv') saat berubah (dan sekali di awal). */
  function formatImpor() {
    return {
      html: '<div class="field" style="margin-bottom:12px"><label>Format berkas</label><div class="seg plain" data-fmt role="group" aria-label="Format berkas impor"><button type="button" data-f="xlsx" class="on">Excel (.xlsx)</button><button type="button" data-f="csv">CSV</button></div></div>',
      ikat: function (root, cb) { const bt = $$('[data-fmt] button', root); bt.forEach(function (b) { b.addEventListener('click', function () { bt.forEach(function (x) { x.classList.toggle('on', x === b); }); cb(b.dataset.f); }); }); cb('xlsx'); }
    };
  }
  /** Mengecilkan foto (potong tengah, rasio W:H) -> data URL JPEG. */
  function kecilkanFoto(file, W, H, q) {
    return new Promise(function (res, rej) {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = Math.max(W / img.width, H / img.height), w = img.width * r, h = img.height * r; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q || 0.85)); };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Berkas bukan gambar yang valid.')); }; img.src = url;
    });
  }
  function bacaFile(file) { return new Promise(function (res, rej) { const r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsText(file); }); }
  function salin(teks) { return navigator.clipboard ? navigator.clipboard.writeText(teks).then(function () { toast('Disalin ke papan klip.', 'success', 1800); }) : Promise.resolve(); }

  function zona() { return (window.App && window.App.publik && window.App.publik.zona) || 'WITA'; }
  window.UI = { zona: zona, icon: icon, esc: esc, $: $, $$: $$, debounce: debounce, html: html, tgl: tgl, tglPendek: tglPendek, bulanIni: bulanIni, opsiBulan: opsiBulan, sapaan: sapaan, inisial: inisial, chip: chip, pill: pill, avatar: avatar, hydrate: hydrate, skeleton: skeleton, empty: empty, errorBox: errorBox, pager: pager, bindPager: bindPager, toast: toast, modal: modal, konfirmasi: konfirmasi, busy: busy, lineChart: lineChart, barChart: barChart, donut: donut, unduhBase64: unduhBase64, unduhBlob: unduhBlob, unduhCsv: unduhCsv, parseCsv: parseCsv, csvKeObjek: csvKeObjek, rowsKeObjek: rowsKeObjek, bacaTabel: bacaTabel, bacaBiner: bacaBiner, unduhXlsx: unduhXlsx, formatImpor: formatImpor, kecilkanFoto: kecilkanFoto, bacaFile: bacaFile, salin: salin, BLN_P: BLN_P };
})();
window.Pages = window.Pages || {};
