/* app.js — kerangka aplikasi: login, rute (#/halaman), sidebar/bottom-nav, sesi, PWA. */
(function () {
  const U = window.UI, A = window.API, $ = U.$, esc = U.esc, icon = U.icon;
  const CFG = window.APP_CONFIG;
  window.Pages = window.Pages || {};

  const MENU = {
    ADMIN: [['dashboard', 'Dashboard', 'grid'], ['absensi', 'Absensi', 'clipboard'], ['kartu', 'Kartu Pelajar', 'idcard'], ['rekap', 'Rekap', 'chart'], ['--', 'Komunikasi'], ['notifikasi', 'Notifikasi WA', 'message'], ['crm', 'Kontak (CRM)', 'users'], ['--', 'Pengelolaan'], ['data', 'Data Master', 'db'], ['pengaturan', 'Pengaturan', 'settings']],
    GURU: [['dashboard', 'Dashboard', 'grid'], ['absensi', 'Absensi', 'clipboard'], ['rekap', 'Rekap', 'chart'], ['pengaturan', 'Pengaturan', 'settings']],
    SISWA: [['dashboard', 'Beranda', 'home'], ['scan', 'Scan', 'scan'], ['kartu-saya', 'Kartu', 'idcard'], ['riwayat', 'Riwayat', 'clipboard'], ['pengaturan', 'Profil', 'user']],
    ORTU: [['dashboard', 'Beranda', 'home'], ['riwayat', 'Riwayat', 'clipboard'], ['pengaturan', 'Profil', 'user']]
  };
  const ROLE_LABEL = { ADMIN: 'Admin / TU', GURU: 'Guru', SISWA: 'Siswa', ORTU: 'Orang Tua' };
  const App = { me: null, publik: A.store.get('publik') || {}, cleanup: null, rute: null, deferredInstall: null };
  window.App = App;

  function parseHash() {
    const h = location.hash.replace(/^#\/?/, ''), q = h.split('?'), seg = q[0].split('/').filter(Boolean), params = {};
    (q[1] || '').split('&').filter(Boolean).forEach(function (p) { const kv = p.split('='); params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
    return { page: seg[0] || '', sub: seg[1] || '', rest: seg.slice(2), params: params };
  }
  App.go = function (path) { location.hash = '#/' + path.replace(/^#?\/?/, ''); };
  App.sekolah = function () { return App.publik.NAMA_SEKOLAH || 'SMP Negeri 3 Kediri'; };

  // ---------------------------------------------------------------- login
  function loginHtml(darurat) {
    const roleBtn = darurat ? '' : '<div class="roles" role="tablist" aria-label="Pilih peran">' + [['ADMIN', 'Admin/TU'], ['GURU', 'Guru'], ['SISWA', 'Siswa'], ['ORTU', 'Orang Tua']].map(function (r, i) { return '<button type="button" role="tab" data-role="' + r[0] + '" class="' + (i === 0 ? 'on' : '') + '">' + r[1] + '</button>'; }).join('') + '</div>';
    return '<main class="login"><div class="login-w"><img src="logo.svg" alt="Logo SIAP"><h1>SIAP</h1><div class="sub">Sistem Informasi Absensi Pelajar • ' + esc(App.sekolah()) + '</div>' +
      '<form class="login-card" id="lf" novalidate><h2>' + (darurat ? 'Akses Darurat' : 'Selamat datang di SIAP') + '</h2><p class="mut" style="margin-top:2px">' + (darurat ? 'Hanya untuk keadaan darurat. Setiap penggunaan dicatat.' : 'Pilih peran Anda untuk melanjutkan') + '</p>' + roleBtn +
      '<div class="field"><label for="lu" id="llu">' + (darurat ? 'Nama pengguna' : 'Email') + '</label><input class="inp" id="lu" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="' + (darurat ? 'darurat' : 'nama@sekolah.sch.id') + '" required></div>' +
      '<div class="field" style="margin-top:14px"><div class="row between"><label for="lp">Kata sandi</label>' + (darurat ? '' : '<a href="#" id="lforgot" class="sm b">Lupa kata sandi?</a>') + '</div><div class="pwd"><input class="inp" id="lp" type="password" autocomplete="current-password" placeholder="Masukkan kata sandi" required><button type="button" class="icon-btn" id="lshow" aria-label="Tampilkan sandi">' + icon('eye', 18) + '</button></div></div>' +
      '<div class="errt" id="lerr" role="alert" style="min-height:18px;margin-top:10px"></div><button class="btn primary block lg" id="lgo" type="submit">Masuk ' + icon('arrow', 18) + '</button>' +
      '<p class="hint center" id="lhelp" style="margin-top:14px">' + (darurat ? 'Kembali ke <a href="#/login">halaman masuk biasa</a>.' : 'Gunakan akun sekolah Anda. Siswa & orang tua masuk dengan NIS.') + '</p></form></div></main>';
  }
  function renderLogin(darurat) {
    A.setSession(null); App.me = null; document.getElementById('app').innerHTML = loginHtml(darurat);
    let role = darurat ? 'DARURAT' : 'ADMIN';
    const lu = $('#lu'), lp = $('#lp'), err = $('#lerr');
    const setRole = function (r) {
      role = r; U.$$('.roles button').forEach(function (b) { b.classList.toggle('on', b.dataset.role === r); b.setAttribute('aria-selected', b.dataset.role === r); });
      const nis = r === 'SISWA' || r === 'ORTU'; $('#llu').textContent = nis ? (r === 'ORTU' ? 'NIS anak' : 'NIS') : 'Email';
      lu.placeholder = nis ? 'Nomor Induk Siswa' : 'nama@sekolah.sch.id'; lu.inputMode = nis ? 'numeric' : 'email'; lu.value = ''; err.textContent = '';
    };
    U.$$('.roles button').forEach(function (b) { b.addEventListener('click', function () { setRole(b.dataset.role); lu.focus(); }); });
    $('#lshow').addEventListener('click', function () { lp.type = lp.type === 'password' ? 'text' : 'password'; });
    const fg = $('#lforgot'); if (fg) fg.addEventListener('click', function (e) { e.preventDefault(); U.modal({ title: 'Lupa kata sandi', size: 'sm', body: '<p class="mut">Hubungi Tata Usaha sekolah untuk mengatur ulang kata sandi Anda. Kata sandi baru akan diberikan langsung dan wajib diganti saat masuk pertama.</p>', buttons: [{ label: 'Mengerti', cls: 'primary' }] }); });
    $('#lf').addEventListener('submit', async function (e) {
      e.preventDefault(); err.textContent = '';
      if (!lu.value.trim() || !lp.value) { err.textContent = 'Isi nama pengguna dan kata sandi.'; return; }
      const btn = $('#lgo'); U.busy(btn, true, 'Memeriksa…');
      const res = darurat ? await A.call('auth.darurat', { username: lu.value, password: lp.value }) : await A.call('auth.login', { role: role, username: lu.value, password: lp.value });
      U.busy(btn, false);
      if (!res.success) { err.textContent = res.message || 'Gagal masuk.'; lp.value = ''; lp.focus(); return; }
      A.setSession(res.data.token, res.data.me); App.me = res.data.me; masuk(res.data.wajibGanti);
    });
    lu.focus(); A.warmup();
  }

  function masuk(wajibGanti) {
    renderShell(); if (!location.hash || /^#\/(login|darurat)/.test(location.hash)) location.hash = '#/dashboard'; else route();
    if (wajibGanti) paksaGantiSandi();
    pasangBel();
  }

  function paksaGantiSandi() {
    const m = U.modal({ title: 'Buat kata sandi baru', static: true, body: '<p class="mut" style="margin-bottom:12px">Demi keamanan, ganti kata sandi awal Anda sebelum melanjutkan. Minimal 8 karakter, memuat huruf dan angka.</p><div class="col"><div class="field"><label>Kata sandi saat ini</label><input class="inp" type="password" id="pl" autocomplete="current-password"></div><div class="field"><label>Kata sandi baru</label><input class="inp" type="password" id="pb" autocomplete="new-password"></div><div class="field"><label>Ulangi kata sandi baru</label><input class="inp" type="password" id="pu" autocomplete="new-password"></div><div class="errt" id="pe"></div></div>',
      buttons: [{ label: 'Keluar', onClick: function () { m.el.remove(); logout(); } }, { label: 'Simpan kata sandi', cls: 'primary', onClick: async function (api, btn) {
        const l = $('#pl', m.el).value, b = $('#pb', m.el).value, u = $('#pu', m.el).value, e = $('#pe', m.el);
        if (b !== u) { e.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
        U.busy(btn, true); const r = await A.call('auth.ubahSandi', { lama: l, baru: b }); U.busy(btn, false);
        if (!r.success) { e.textContent = r.message; return; }
        A.setSession(r.data.token, App.me); api.el.remove(); U.toast('Kata sandi berhasil diubah.', 'success');
      } }] });
  }

  async function logout(semua) {
    if (semua) await A.call('auth.logout', {});
    A.setSession(null); App.me = null; clearInterval(App.bel); location.hash = '#/login';
  }
  App.logout = logout;
  A.onAuthLost = function () { if (!App.me) return; U.toast('Sesi berakhir. Silakan masuk kembali.', 'warn'); logout(); };

  // ---------------------------------------------------------------- kerangka
  function renderShell() {
    const me = App.me, items = MENU[me.role] || MENU.SISWA, nav = items.map(function (m) {
      return m[0] === '--' ? '<div class="sep">' + esc(m[1]) + '</div>' : '<a href="#/' + m[0] + '" data-nav="' + m[0] + '">' + icon(m[2], 20) + '<span>' + esc(m[1]) + '</span></a>';
    }).join('');
    const bnav = items.filter(function (m) { return m[0] !== '--'; }).slice(0, 5).map(function (m) { return '<a href="#/' + m[0] + '" data-nav="' + m[0] + '">' + icon(m[2], 22) + '<span>' + esc(m[1]) + '</span></a>'; }).join('');
    const staf = me.role === 'ADMIN' || me.role === 'GURU';
    document.getElementById('app').innerHTML =
      '<div class="app"><aside class="sidebar"><div class="brand"><img src="logo.svg" alt=""><div><b>SIAP</b><span>' + esc(App.sekolah()) + '</span></div></div><nav class="nav" aria-label="Menu utama">' + nav + '</nav>' +
      '<div class="side-foot"><div class="side-card"><b>' + esc(ROLE_LABEL[me.role]) + '</b><span>' + esc((App.publik.SEMESTER ? 'Semester ' + App.publik.SEMESTER + ' • ' : '') + 'TA ' + (App.publik.TAHUN_AJARAN || '')) + '</span></div></div></aside>' +
      '<div class="main"><header class="topbar">' + (staf ? '<div class="search">' + icon('search', 18) + '<input id="gs" type="search" placeholder="Cari siswa, kelas, atau NIS…" aria-label="Pencarian"></div>' : '') + '<div class="sp grow"></div>' +
      '<button class="icon-btn" id="bel" aria-label="Notifikasi">' + icon('bell', 22) + '<span class="dot hide" id="beln"></span></button>' +
      '<button class="usr" id="usr" aria-haspopup="menu"><span id="tav">' + U.avatar(me.nama, me.foto, 38) + '</span><div><b>' + esc(me.nama) + '</b><span>' + esc(ROLE_LABEL[me.role]) + (me.kelas ? ' • Kelas ' + esc(me.kelas) : '') + '</span></div></button></header>' +
      '<div id="offline" class="banner red hide" style="margin:12px 24px 0">' + icon('alert', 18) + 'Anda sedang offline. Perubahan tidak dapat disimpan sampai tersambung kembali.</div><main class="content" id="view" tabindex="-1"></main></div>' +
      '<nav class="bottomnav" aria-label="Menu utama">' + bnav + '</nav></div>';
    const gs = $('#gs'); if (gs) gs.addEventListener('keydown', function (e) { if (e.key === 'Enter' && gs.value.trim()) { App.go('data/siswa?cari=' + encodeURIComponent(gs.value.trim())); gs.blur(); } });
    $('#bel').addEventListener('click', function () { App.go(me.role === 'ADMIN' ? 'notifikasi' : me.role === 'GURU' ? 'absensi' : 'dashboard'); });
    $('#usr').addEventListener('click', function (e) { e.stopPropagation(); menuPengguna(); });
    U.hydrate($('#tav'));
    setOffline();
  }
  App.perbaruiAvatar = function () { const t = $('#tav'); if (t && App.me) { t.innerHTML = U.avatar(App.me.nama, App.me.foto, 38); U.hydrate(t); } };
  function menuPengguna() {
    const ada = $('.menu'); if (ada) { ada.remove(); return; }
    const m = U.html('<div class="menu" role="menu"><button data-a="set">' + icon('settings', 18) + 'Pengaturan akun</button><button data-a="out">' + icon('logout', 18) + 'Keluar</button><button data-a="all">' + icon('shield', 18) + 'Keluar dari semua perangkat</button></div>');
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { const b = e.target.closest('button'); if (!b) return; m.remove(); if (b.dataset.a === 'set') App.go('pengaturan'); else logout(b.dataset.a === 'all'); });
    setTimeout(function () { document.addEventListener('click', function f() { m.remove(); document.removeEventListener('click', f); }); }, 0);
  }
  function setOffline() { const o = $('#offline'); if (o) o.classList.toggle('hide', navigator.onLine); }
  window.addEventListener('online', setOffline); window.addEventListener('offline', setOffline);

  function pasangBel() {
    clearInterval(App.bel); if (!App.me || App.me.role !== 'ADMIN') return;
    const cek = async function () { if (document.hidden || !App.me) return; const r = await A.call('notif.stats', {}, { noRetry: true }); const n = $('#beln'); if (r.success && n) { n.textContent = r.data.perluUlang; n.classList.toggle('hide', !r.data.perluUlang); } };
    cek(); App.bel = setInterval(cek, 90000);
  }

  // ---------------------------------------------------------------- rute
  function route() {
    const r = parseHash();
    if (r.page === 'darurat') { if (App.me) { location.hash = '#/dashboard'; return; } renderLogin(true); return; }
    if (!App.me) { if (r.page !== 'login') { location.hash = '#/login'; return; } if (!$('#lf')) renderLogin(false); return; }
    if (!$('#view')) renderShell();
    if (r.page === '' || r.page === 'login') { location.hash = '#/dashboard'; return; }
    const pg = window.Pages[r.page], boleh = (MENU[App.me.role] || []).some(function (m) { return m[0] === r.page; });
    if (!pg || !boleh) { location.hash = '#/dashboard'; return; }
    if (App.cleanup) { try { App.cleanup(); } catch (e) { /* abaikan */ } App.cleanup = null; }
    U.$$('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.dataset.nav === r.page); });
    const v = $('#view'); v.innerHTML = '<div class="col">' + U.skeleton(1, 'h') + U.skeleton(3) + '</div>'; document.title = (pg.title || 'SIAP') + ' — SIAP';
    window.scrollTo(0, 0); App.rute = r;
    try { const c = pg.render(v, { me: App.me, sub: r.sub, rest: r.rest, params: r.params }); Promise.resolve(c).then(function (fn) { if (typeof fn === 'function') App.cleanup = fn; }).catch(function (e) { gagal(v, e); }); } catch (e) { gagal(v, e); }
  }
  function gagal(v, e) { console.error(e); v.innerHTML = U.errorBox('Terjadi kesalahan menampilkan halaman: ' + (e && e.message ? e.message : e), 'retry'); const b = $('#retry'); if (b) b.addEventListener('click', route); }
  App.refresh = route;
  window.addEventListener('hashchange', route);

  // ---------------------------------------------------------------- PWA
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); App.deferredInstall = e; if (A.store.get('installTolak')) return;
    setTimeout(function () {
      if (!App.me || $('.install')) return;
      const b = U.html('<div class="install"><div class="grow"><b>Pasang SIAP di layar utama</b><div class="sm" style="color:#B7C6EE">Buka lebih cepat, seperti aplikasi.</div></div><button class="btn primary sm" id="ins">Pasang</button><button class="icon-btn" id="inx" aria-label="Tutup" style="color:#fff">' + icon('x', 18) + '</button></div>');
      document.body.appendChild(b); $('#inx', b).addEventListener('click', function () { A.store.set('installTolak', 1); b.remove(); });
      $('#ins', b).addEventListener('click', async function () { b.remove(); App.deferredInstall.prompt(); await App.deferredInstall.userChoice; App.deferredInstall = null; });
    }, 4000);
  });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* abaikan */ }); });

  // ---------------------------------------------------------------- mulai
  async function boot() {
    if (!A.configured()) { document.getElementById('app').innerHTML = '<main class="login"><div class="login-card" style="max-width:520px"><h2>Konfigurasi belum lengkap</h2><p class="mut" style="margin:8px 0 12px">Buka berkas <code>js/config.js</code> lalu isi <code>GAS_URL</code> dengan URL Web App (berakhiran <code>/exec</code>) dari Google Apps Script. Panduan lengkap ada di <b>PANDUAN-INSTALASI.md</b>.</p></div></main>'; return; }
    A.warmup();
    A.call('pub.config', {}).then(function (r) { if (r.success) { App.publik = r.data; A.store.set('publik', r.data); const s = $('.login-w .sub'); if (s) s.textContent = 'Sistem Informasi Absensi Pelajar • ' + App.sekolah(); } });
    const s = A.loadSession();
    if (s) {
      App.me = s.user; renderShell(); route(); pasangBel();
      A.call('auth.me', {}).then(function (r) { if (r.success) { App.me = r.data.me; A.setSession(A.state.token, r.data.me); if (r.data.wajibGanti) paksaGantiSandi(); } });
    } else route();
    if (!location.hash) location.hash = App.me ? '#/dashboard' : '#/login';
  }
  boot();
})();
