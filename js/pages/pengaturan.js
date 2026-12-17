/* pengaturan.js — profil, ubah kata sandi, pengaturan sekolah (admin), kinerja. */
(function () {
  const U = window.UI, A = window.API, esc = U.esc, icon = U.icon, $ = U.$;
  const ROLE = { ADMIN: 'Admin / Tata Usaha', GURU: 'Guru', SISWA: 'Siswa', ORTU: 'Orang Tua' };

  window.Pages.pengaturan = {
    title: 'Pengaturan',
    render: async function (root, ctx) {
      const me = ctx.me, admin = me.role === 'ADMIN';
      root.innerHTML = '<div class="page-h"><div><h1>' + (admin || me.role === 'GURU' ? 'Pengaturan' : 'Profil') + '</h1><p>Kelola akun dan preferensi Anda.</p></div></div><div class="grid g2" id="pg"></div>';
      const g = $('#pg', root);
      const profil = '<div class="card"><div class="card-h"><h2>Profil</h2></div><div class="row" style="margin-bottom:14px">' + U.avatar(me.nama, '', 56) + '<div><div class="b" style="font-size:16px">' + esc(me.nama) + '</div><div class="mut">' + esc(ROLE[me.role]) + '</div></div></div><dl class="kv"><dt>Nama pengguna</dt><dd>' + esc(me.username) + '</dd>' + (me.kelas ? '<dt>Kelas</dt><dd>' + esc(me.kelas) + '</dd>' : '') + (me.mapel ? '<dt>Mata pelajaran</dt><dd>' + esc(me.mapel) + '</dd>' : '') + (me.waliKelas ? '<dt>Wali kelas</dt><dd>' + esc(me.waliKelas) + '</dd>' : '') + (me.anak ? '<dt>Anak</dt><dd>' + me.anak.map(function (a) { return esc(a.nama) + ' (' + esc(a.kelas) + ')'; }).join(', ') + '</dd>' : '') + '</dl>' +
        '<div class="row wrap" style="margin-top:16px"><button class="btn" id="po">' + icon('logout', 18) + ' Keluar</button><button class="btn" id="pa">' + icon('shield', 18) + ' Keluar dari semua perangkat</button></div></div>';
      const sandi = me.darurat ? '<div class="card"><div class="card-h"><h2>Rotasi kredensial darurat</h2></div><p class="mut" style="margin-bottom:12px">Anda masuk lewat akses darurat. Ganti sandi darurat (min. 12 karakter, huruf + angka) setelah selesai.</p><div class="col"><div class="field"><label>Sandi darurat baru</label><input class="inp" type="password" id="dn" autocomplete="new-password"></div><button class="btn primary" id="dr">Simpan sandi darurat</button></div></div>'
        : '<div class="card"><div class="card-h"><h2>Ubah kata sandi</h2></div><div class="col"><div class="field"><label>Kata sandi saat ini</label><input class="inp" type="password" id="sl" autocomplete="current-password"></div><div class="field"><label>Kata sandi baru</label><input class="inp" type="password" id="sb" autocomplete="new-password"><span class="hint">Minimal 8 karakter, memuat huruf dan angka.</span></div><div class="field"><label>Ulangi kata sandi baru</label><input class="inp" type="password" id="su" autocomplete="new-password"></div><div class="errt" id="se"></div><button class="btn primary" id="ss">Simpan kata sandi</button></div></div>';
      g.innerHTML = profil + sandi;
      $('#po', root).addEventListener('click', function () { window.App.logout(false); }); $('#pa', root).addEventListener('click', async function () { if (await U.konfirmasi('Anda akan keluar dari SEMUA perangkat, termasuk perangkat ini.', { ok: 'Keluar semua' })) window.App.logout(true); });
      const ss = $('#ss', root); if (ss) ss.addEventListener('click', async function () {
        const e = $('#se', root); e.textContent = ''; if ($('#sb', root).value !== $('#su', root).value) { e.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
        U.busy(ss, true); const r = await A.call('auth.ubahSandi', { lama: $('#sl', root).value, baru: $('#sb', root).value }); U.busy(ss, false);
        if (!r.success) { e.textContent = r.message; return; } A.setSession(r.data.token, me); U.toast('Kata sandi diubah. Perangkat lain otomatis keluar.', 'success'); ['#sl', '#sb', '#su'].forEach(function (s) { $(s, root).value = ''; });
      });
      const dr = $('#dr', root); if (dr) dr.addEventListener('click', async function () { U.busy(dr, true); const r = await A.call('auth.daruratRotasi', { baru: $('#dn', root).value }); U.busy(dr, false); if (!r.success) { U.toast(r.message, 'error'); return; } A.setSession(r.data.token, me); $('#dn', root).value = ''; U.toast(r.message, 'success'); });

      if (!admin) return;
      const r = await A.call('pengaturan.get', {}); if (!r.success) { g.insertAdjacentHTML('beforeend', '<div class="card">' + U.errorBox(r.message) + '</div>'); return; }
      const p = r.data.pengaturan, f = function (k, l, o) { o = o || {}; return '<div class="field"' + (o.full ? ' style="grid-column:1/-1"' : '') + '><label for="p-' + k + '">' + l + '</label>' + (o.ta ? '<textarea class="ta" id="p-' + k + '" maxlength="300">' + esc(p[k]) + '</textarea>' : o.sel ? '<select class="sel" id="p-' + k + '">' + o.sel.map(function (v) { return '<option' + (p[k] === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select>' : '<input class="inp" id="p-' + k + '" value="' + esc(p[k]) + '"' + (o.ph ? ' placeholder="' + o.ph + '"' : '') + '>') + (o.hint ? '<span class="hint">' + o.hint + '</span>' : '') + '</div>'; };
      g.insertAdjacentHTML('beforeend', '<div class="card" style="grid-column:1/-1"><div class="card-h"><div><h2>Pengaturan sekolah</h2><p>Tampil di halaman masuk, kartu pelajar, dan pesan notifikasi.</p></div></div><div class="grid g2" style="gap:14px">' + f('NAMA_SEKOLAH', 'Nama sekolah') + f('TAHUN_AJARAN', 'Tahun ajaran', { ph: '2026/2027' }) + f('SEMESTER', 'Semester', { sel: ['Ganjil', 'Genap'] }) + f('SEMESTER_MULAI', 'Bulan awal semester', { ph: '2026-07', hint: 'Format yyyy-MM. Dipakai menghitung persentase kehadiran semester.' }) + f('KUTIPAN', 'Kutipan dashboard', { ta: true, full: true }) + '</div><div style="margin-top:16px"><button class="btn primary" id="psv">Simpan pengaturan</button></div></div>');
      $('#psv', root).addEventListener('click', async function (e) {
        const b = e.currentTarget, body = {}; ['NAMA_SEKOLAH', 'TAHUN_AJARAN', 'SEMESTER', 'SEMESTER_MULAI', 'KUTIPAN'].forEach(function (k) { body[k] = $('#p-' + k, root).value; });
        if (body.SEMESTER_MULAI && !/^\d{4}-(0[1-9]|1[0-2])$/.test(body.SEMESTER_MULAI)) { U.toast('Bulan awal semester harus berformat yyyy-MM (mis. 2026-07).', 'error'); return; }
        U.busy(b, true); const x = await A.call('pengaturan.simpan', { pengaturan: body }); U.busy(b, false); U.toast(x.message, x.success ? 'success' : 'error');
        if (x.success) { window.App.publik = Object.assign(window.App.publik, { NAMA_SEKOLAH: body.NAMA_SEKOLAH, TAHUN_AJARAN: body.TAHUN_AJARAN, SEMESTER: body.SEMESTER }); A.store.set('publik', window.App.publik); A.bersihCache && A.bersihCache(); }
      });
      const pf = A.perf.log.slice(-8).reverse();
      g.insertAdjacentHTML('beforeend', '<div class="card" style="grid-column:1/-1"><div class="card-h"><div><h2>Kinerja sistem</h2><p>Waktu respons panggilan terakhir dari perangkat ini • versi ' + esc(r.data.versi) + '</p></div></div>' + (pf.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Aksi</th><th class="num">Total (ms)</th><th class="num">Server (ms)</th></tr></thead><tbody>' + pf.map(function (x) { return '<tr><td><code>' + esc(x.action) + '</code></td><td class="num">' + x.total + '</td><td class="num">' + (x.server == null ? '–' : x.server) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="hint" style="margin-top:8px">Server &lt; 1.000 ms = cepat. Panggilan pertama setelah lama tidak dipakai bisa lebih lambat (server “dingin”).</p>' : '<p class="mut">Belum ada data.</p>') + '</div>');
    }
  };
})();
