/* dashboard.js — beranda per peran (Admin/Guru, Siswa, Orang Tua) + halaman Riwayat. */
(function () {
  const U = window.UI, A = window.API, esc = U.esc, icon = U.icon, $ = U.$;

  function hero(d, sub, kuncir) {
    return '<section class="card hero"><div><div class="date">' + icon('calendar', 16) + '<span>' + esc(d.tanggalIndo) + '</span></div><h1>' + esc(U.sapaan()) + ', ' + esc(d.nama) + '</h1><p class="mut">' + esc(sub) + '</p></div>' +
      (d.kutipan ? '<div class="quote">' + icon('quote', 22) + '<div>“' + esc(d.kutipan) + '”<div class="sm" style="font-style:normal;font-weight:600;margin-top:4px">— Motivasi Harian</div></div></div>' : '') + '</section>';
  }
  function kpi(label, nilai, sub, ic, warna, bar) {
    return '<div class="card kpi"><div class="top"><span class="kpi-ic ' + warna + '">' + icon(ic, 22) + '</span><span>' + esc(label) + '</span></div><div class="kpi-v">' + nilai + '</div>' + (bar !== undefined && bar !== null ? '<div class="bar"><i style="width:' + bar + '%"></i></div>' : '') + (sub ? '<div class="kpi-s">' + esc(sub) + '</div>' : '') + '</div>';
  }
  function pengumuman(list, admin) {
    return '<div class="card"><div class="card-h"><h2>Pengumuman</h2>' + (admin ? '<a href="#/data/pengumuman" class="b sm">Kelola</a>' : '') + '</div>' +
      (list && list.length ? list.map(function (p) { return '<div class="list-i"><span class="dotc ' + esc(p.warna === 'pink' ? '' : p.warna) + '"></span><div class="grow">' + esc(p.judul) + '</div><span class="sm mut nowrap">' + esc(U.tglPendek(p.tanggal)) + '</span></div>'; }).join('') : '<p class="mut">Belum ada pengumuman.</p>') + '</div>';
  }
  function jadwalTabel(list, o) {
    o = o || {};
    if (!list || !list.length) return U.empty('Tidak ada jadwal hari ini', 'Nikmati harimu! Jadwal pelajaran tampil di sini sesuai hari.');
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mata Pelajaran</th>' + (o.kelas ? '<th>Kelas</th>' : '') + '<th>Guru</th><th>Ruang</th><th>Waktu</th>' + (o.status ? '<th>Absensi</th>' : '') + '</tr></thead><tbody>' +
      list.map(function (j) {
        return '<tr' + (o.klik ? ' style="cursor:pointer" data-k="' + esc(j.kelas) + '" data-m="' + esc(j.mapel) + '"' : '') + '><td class="nm">' + esc(j.mapel) + '</td>' + (o.kelas ? '<td>' + esc(j.kelas) + '</td>' : '') + '<td>' + esc(j.guru) + '</td><td class="mut">' + esc(j.ruang) + '</td><td class="nowrap">' + esc(j.mulai) + ' – ' + esc(j.selesai) + '</td>' + (o.status ? '<td>' + (j.sudahInput ? U.pill('Selesai', 'green') : U.pill('Belum', 'amber')) + '</td>' : '') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  // ------------------------------------------------------------ ADMIN / GURU
  function tampilStaf(root, d, me) {
    const admin = me.role === 'ADMIN', k = d.kpi;
    root.innerHTML = hero(d, admin ? 'Ringkasan kehadiran seluruh sekolah hari ini.' : 'Jadwal dan status absensi kelas Anda hari ini.') +
      '<div class="grid g4 kpis" style="margin-top:20px">' + kpi('Kehadiran Hari Ini', k.persen === null ? '–' : k.persen + '%', k.persen === null ? 'Belum ada absensi masuk' : '', 'check', 'm-mint', k.persen || 0) +
      kpi('Siswa Tidak Hadir', '<span style="color:var(--alpa)">' + k.tidakHadir + '</span>', admin ? 'Di semua kelas' : 'Di kelas Anda', 'ban', 'm-pink') +
      kpi('Belum Diinput', '<span style="color:var(--izin)">' + k.pending + '</span>', 'Sesi menunggu absensi', 'clipboard', 'm-peach') + kpi('Kelas Hari Ini', k.kelasHariIni, 'Sesi terjadwal', 'book', 'm-lav') + '</div>' +
      '<div class="grid g-main" style="margin-top:20px"><div class="card"><div class="card-h"><h2>Jadwal Hari Ini</h2>' + (d.jadwalTotal > d.jadwal.length ? '<a class="b sm" href="#/data/jadwal">Lihat semua (' + d.jadwalTotal + ')</a>' : '') + '</div>' + jadwalTabel(d.jadwal, { kelas: true, status: true, klik: true }) + '</div>' +
      '<div class="col" style="gap:20px">' + pengumuman(d.pengumuman, admin) + '<div class="card"><div class="card-h"><h2>Aksi Cepat</h2></div><div class="stack"><button class="qa m-pink" data-go="absensi">Input Absensi ' + icon('arrow', 18) + '</button>' + (admin ? '<button class="qa m-lav" data-go="kartu">Cetak Kartu ' + icon('arrow', 18) + '</button>' : '') + '<button class="qa m-mint" data-go="rekap">Lihat Rekap ' + icon('arrow', 18) + '</button></div></div></div></div>';
    U.$$('[data-go]', root).forEach(function (b) { b.addEventListener('click', function () { window.App.go(b.dataset.go); }); });
    U.$$('tr[data-k]', root).forEach(function (r) { r.addEventListener('click', function () { window.App.go('absensi?kelas=' + encodeURIComponent(r.dataset.k) + '&mapel=' + encodeURIComponent(r.dataset.m)); }); });
  }

  // ------------------------------------------------------------ SISWA
  function tampilSiswa(root, d) {
    const r = d.ringkas, s = d.siswa;
    root.innerHTML = hero(d, 'Ringkasan kehadiran dan jadwal pelajaran Anda hari ini di ' + d.sekolah + '.') +
      '<div class="grid g4 kpis" style="margin-top:20px">' + kpi('Kehadiranku', r.persen === null ? '–' : r.persen + '%', r.label, 'check', 'm-mint', r.persen || 0) + kpi('Sakit / Izin', (r.sakit + r.izin) + '<span class="sm mut" style="font-family:var(--font-b);font-weight:500"> sesi</span>', 'Dengan keterangan', 'alert', 'm-peach') +
      kpi('Alpa', '<span style="color:' + (r.alpa ? 'var(--alpa)' : 'inherit') + '">' + r.alpa + '</span><span class="sm mut" style="font-family:var(--font-b);font-weight:500"> sesi</span>', 'Tanpa keterangan', 'ban', 'm-pink') + kpi('Kelas Hari Ini', d.jadwal.length, 'Mata pelajaran terjadwal', 'book', 'm-lav') + '</div>' +
      '<div class="grid g-main" style="margin-top:20px"><div class="card"><div class="card-h"><h2>Jadwal Hari Ini</h2></div>' + jadwalTabel(d.jadwal) + '</div>' +
      '<div class="col" style="gap:20px"><div class="card"><div class="card-h"><h2>Kartu Pelajar Digital</h2>' + U.pill(d.kartu.status === 'Hilang' ? 'Tidak aktif' : 'Aktif', d.kartu.status === 'Hilang' ? 'red' : 'green') + '</div>' +
      '<div style="background:var(--navy);color:#fff;border-radius:16px;padding:16px"><div class="row between sm" style="color:#B7C6EE"><b style="color:#fff;letter-spacing:.04em">' + esc(d.sekolah.toUpperCase()) + '</b><span>' + esc(d.tahunAjaran) + '</span></div><div class="row" style="margin:14px 0">' + U.avatar(s.nama, s.foto, 64) + '<div><div style="font:700 18px/22px var(--font-h)">' + esc(s.nama) + '</div><div class="sm" style="color:#B7C6EE">NIS: ' + esc(s.nis) + '<br>Kelas: ' + esc(s.kelas) + '</div></div></div><div class="sm" style="color:#B7C6EE;border-top:1px solid rgba(255,255,255,.12);padding-top:10px">SIAP • Kartu Pelajar</div></div>' +
      '<button class="btn primary block" style="margin-top:14px" data-go="kartu-saya">' + icon('idcard', 18) + ' Lihat Kartu Lengkap</button></div>' + pengumuman(d.pengumuman, false) + '</div></div>';
    U.$$('[data-go]', root).forEach(function (b) { b.addEventListener('click', function () { window.App.go(b.dataset.go); }); }); U.hydrate(root);
  }

  // ------------------------------------------------------------ ORANG TUA
  function tampilOrtu(root, d, muat) {
    const r = d.ringkas, s = d.siswa, hi = d.hariIni === 'ada_tidak_hadir' ? ['Hari Ini: ada ketidakhadiran', 'amber'] : d.hariIni === 'hadir' ? ['Hari Ini: Hadir', 'green'] : ['Hari Ini: belum ada data', ''];
    const warna = r.persen === null ? '#CBD2DF' : r.persen >= 85 ? '#16A34A' : r.persen >= 75 ? '#CA8A04' : '#DC2626';
    root.innerHTML = '<div class="page-h"><div><h1>Dashboard Orang Tua</h1><p>Pantau kehadiran dan notifikasi sekolah secara ringkas.</p></div><span class="pill ' + hi[1] + '"><span class="stat-dot" style="margin:0 2px 0 0;background:' + (hi[1] === 'amber' ? 'var(--izin)' : hi[1] === 'green' ? 'var(--hadir)' : '#9CA3AF') + '"></span>' + esc(hi[0]) + '</span></div>' +
      '<div class="card row between wrap" style="margin-bottom:20px"><div class="row">' + U.avatar(s.nama, s.foto, 72) + '<div><div class="row gap-s wrap"><h2 style="font-size:22px">' + esc(s.nama) + '</h2><span class="pill purple">Kelas ' + esc(s.kelas) + '</span></div><div class="mut">NIS: ' + esc(s.nis) + (s.waliKelas ? ' • Wali Kelas: ' + esc(s.waliKelas) : '') + '</div></div></div>' + (d.anak.length > 1 ? '<button class="btn" id="ganti">' + icon('swap', 16) + ' Ganti Anak</button>' : '') + '</div>' +
      '<div class="grid g2"><div class="card"><div class="card-h"><div><h2>Ringkasan Kehadiran</h2><p>Semester ' + esc(d.semester) + ' • TA ' + esc(d.tahunAjaran) + '</p></div>' + U.pill(r.label, r.persen !== null && r.persen >= 85 ? 'green' : 'amber') + '</div>' +
      '<div class="row wrap gap-l" style="justify-content:center">' + U.donut(r.persen, { color: warna }) + '<div class="row grow" style="min-width:240px;align-items:stretch"><div class="mini-stat m-mint"><b>' + r.hadir + '</b><span>Hadir</span></div><div class="mini-stat" style="background:var(--izin-bg);color:var(--izin)"><b>' + (r.sakit + r.izin) + '</b><span>Sakit/Izin</span></div><div class="mini-stat" style="background:var(--alpa-bg);color:var(--alpa)"><b>' + r.alpa + '</b><span>Alpa</span></div></div></div></div>' +
      '<div class="card"><div class="card-h"><div class="row"><span class="kpi-ic m-pink">' + icon('bell', 20) + '</span><div><h2>Preferensi Notifikasi</h2><p>Peringatan absensi real-time</p></div></div></div><div class="stack">' +
      '<div class="row" style="background:#F1F4F9;border-radius:14px;padding:14px 16px"><span style="color:var(--hadir)">' + icon('message', 22) + '</span><div class="grow"><b>WhatsApp</b><div class="sm mut">' + esc(d.pref.noWA || 'Nomor belum terdaftar — hubungi Tata Usaha') + '</div></div><label class="sw"><input type="checkbox" id="pw"' + (d.pref.wa ? ' checked' : '') + ' aria-label="Notifikasi WhatsApp"><i></i></label></div>' +
      '<div class="row" style="background:#F1F4F9;border-radius:14px;padding:14px 16px"><span style="color:var(--navy)">' + icon('mail', 22) + '</span><div class="grow"><b>Email</b><div class="sm mut">' + esc(d.pref.email_ || 'Email belum terdaftar — hubungi Tata Usaha') + '</div></div><label class="sw"><input type="checkbox" id="pe"' + (d.pref.email ? ' checked' : '') + ' aria-label="Notifikasi Email"><i></i></label></div></div></div></div>' +
      '<div class="card" style="margin-top:20px"><div class="card-h"><div><h2>Riwayat Kehadiran Terbaru</h2><p>Catatan absensi per mata pelajaran</p></div><a href="#/riwayat" class="b sm">Lihat Semua</a></div>' + riwayatTabel(d.riwayat) + '</div>';
    const simpan = async function () { const x = await A.call('ortu.pref', { nis: s.nis, wa: $('#pw', root).checked, email: $('#pe', root).checked }); U.toast(x.message, x.success ? 'success' : 'error'); };
    $('#pw', root).addEventListener('change', simpan); $('#pe', root).addEventListener('change', simpan);
    const g = $('#ganti', root); if (g) g.addEventListener('click', function () {
      const m = U.modal({ title: 'Pilih anak', size: 'sm', body: d.anak.map(function (a) { return '<button class="btn block" style="justify-content:space-between;margin-bottom:8px" data-n="' + esc(a.nis) + '"><span>' + esc(a.nama) + '</span><span class="mut">Kelas ' + esc(a.kelas) + '</span></button>'; }).join('') });
      U.$$('[data-n]', m.el).forEach(function (b) { b.addEventListener('click', function () { m.close(); A.store.set('anakAktif', b.dataset.n); muat(); }); });
    }); U.hydrate(root);
  }
  function riwayatTabel(list) {
    if (!list || !list.length) return U.empty('Belum ada riwayat', 'Catatan absensi akan tampil di sini setelah guru menginput kehadiran.');
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Mata Pelajaran</th><th>Waktu</th><th class="right">Status</th></tr></thead><tbody>' + list.map(function (r) { return '<tr><td>' + esc(U.tgl(r.tanggal)) + '</td><td class="nm">' + esc(r.mapel) + '</td><td class="mut">' + esc(r.jam) + ' ' + U.zona() + '</td><td class="right">' + U.chip(r.status) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }

  window.Pages.dashboard = {
    title: 'Dashboard',
    render: function (root, ctx) {
      const me = ctx.me, muat = function () {
        const data = me.role === 'ORTU' ? { nis: A.store.get('anakAktif') || '' } : {};
        let tampil = false;
        A.swr('dash.get', data, function (res, cache) {
          if (!res.success) { if (!tampil) { root.innerHTML = U.errorBox(res.message, 'dr'); const b = $('#dr', root); if (b) b.addEventListener('click', muat); } return; }
          tampil = true; const d = res.data;
          if (me.role === 'ADMIN' || me.role === 'GURU') tampilStaf(root, d, me); else if (me.role === 'SISWA') tampilSiswa(root, d); else tampilOrtu(root, d, muat);
          if (!cache && d.nq) A.call('notif.drain', {});
        }, 0);
      };
      muat();
      const t = setInterval(function () { if (!document.hidden && me.role !== 'ORTU') muat(); }, 120000);
      return function () { clearInterval(t); };
    }
  };

  // ------------------------------------------------------------ RIWAYAT (siswa & orang tua)
  window.Pages.riwayat = {
    title: 'Riwayat Kehadiran',
    render: async function (root, ctx) {
      root.innerHTML = '<div class="page-h"><div><h1>Riwayat Kehadiran</h1><p>30 catatan absensi terakhir per mata pelajaran.</p></div></div><div class="card" id="rw">' + U.skeleton(5) + '</div>';
      const r = await A.call('ortu.riwayat', ctx.me.role === 'ORTU' ? { nis: A.store.get('anakAktif') || '' } : {});
      $('#rw', root).innerHTML = r.success ? riwayatTabel(r.data.riwayat) : U.errorBox(r.message);
    }
  };
})();
