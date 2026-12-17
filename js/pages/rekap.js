/* rekap.js — rekap kehadiran bulanan: grafik, filter, tabel, detail siswa, ekspor PDF/Excel. */
(function () {
  const U = window.UI, A = window.API, esc = U.esc, icon = U.icon, $ = U.$;

  window.Pages.rekap = {
    title: 'Rekap Kehadiran',
    render: async function (root, ctx) {
      const f = { bulan: U.bulanIni(), kelas: '', mapel: '', cari: '', halaman: 1 }; let last = null, seq = 0;
      const bln = U.opsiBulan(12);
      root.innerHTML = '<div class="page-h"><div><h1>Rekap Kehadiran Bulanan</h1><p>Rekapitulasi kehadiran siswa bulanan.</p></div><div class="field" style="min-width:200px"><label class="sr" for="rb">Bulan</label><select class="sel" id="rb">' + bln.map(function (b) { return '<option value="' + b.v + '">' + b.t + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="grid g2"><div class="card"><div class="card-h"><div><h2>Tren Kehadiran</h2><p id="rt-s">Persentase kehadiran harian</p></div><div class="legend"><span><i style="background:#1B2A4A"></i>Hadir</span><span><i style="background:#F2457A"></i>Izin/Sakit</span></div></div><div id="rt">' + U.skeleton(4) + '</div></div>' +
        '<div class="card"><div class="card-h"><div><h2>Kehadiran per Kelas</h2><p>Rata-rata kehadiran per kelas</p></div><span class="pill green" id="rr">–</span></div><div id="rk">' + U.skeleton(4) + '</div></div></div>' +
        '<div class="card" style="margin-top:20px"><div class="row wrap"><div class="search grow" style="max-width:none;min-width:200px">' + icon('search', 18) + '<input id="rc" type="search" placeholder="Cari nama siswa atau NIS…" aria-label="Cari siswa" style="height:44px;background:#fff"></div><select class="sel" id="rk2" style="width:auto;min-width:140px" aria-label="Kelas"><option value="">Semua Kelas</option></select><select class="sel" id="rm" style="width:auto;min-width:170px" aria-label="Mata pelajaran"><option value="">Semua Mata Pelajaran</option></select>' +
        '<button class="btn pink-o" id="rpdf">' + icon('file', 18) + ' PDF</button><button class="btn primary" id="rxls">' + icon('chart', 18) + ' Excel</button></div></div>' +
        '<div class="card flush" style="margin-top:20px"><div id="rtb">' + U.skeleton(5) + '</div><div id="rpg"></div></div>';

      const badge = function (r) { if (!r.total) return U.pill('Belum ada data', ''); return r.status === 'alpa' ? U.pill('Alpa', 'red') : r.status === 'sakitizin' ? U.pill('Sakit/Izin', 'amber') : U.pill('Hadir ' + r.persen + '%', 'green'); };
      const muat = async function () {
        const my = ++seq; $('#rtb', root).innerHTML = U.skeleton(5);
        const r = await A.call('rekap.bulanan', f); if (my !== seq) return;
        if (!r.success) { $('#rtb', root).innerHTML = U.errorBox(r.message, 'rr2'); $('#rr2', root).addEventListener('click', muat); return; }
        const d = r.data; last = d;
        if ($('#rk2', root).options.length <= 1) { $('#rk2', root).innerHTML = '<option value="">Semua Kelas</option>' + d.kelas.map(function (k) { return '<option value="' + esc(k) + '">Kelas ' + esc(k) + '</option>'; }).join(''); $('#rm', root).innerHTML = '<option value="">Semua Mata Pelajaran</option>' + d.mapel.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join(''); }
        $('#rt', root).innerHTML = U.lineChart({ labels: d.tren.map(function (t) { return U.tglPendek(t.tgl); }), series: [{ values: d.tren.map(function (t) { return t.hadir; }), color: '#1B2A4A' }, { values: d.tren.map(function (t) { return t.izin; }), color: '#F2457A' }], aria: 'Tren kehadiran harian ' + d.bulanIndo });
        $('#rt-s', root).textContent = 'Persentase kehadiran harian bulan ' + d.bulanIndo;
        $('#rk', root).innerHTML = U.barChart({ labels: d.perKelas.map(function (k) { return k.kelas; }), values: d.perKelas.map(function (k) { return k.persen; }), aria: 'Kehadiran per kelas' });
        $('#rr', root).textContent = d.rata === null ? '–' : d.rata + '% rata-rata';
        $('#rtb', root).innerHTML = d.rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>NIS</th><th>Nama Siswa</th><th>Kelas</th><th class="num">Hadir</th><th class="num">Sakit/Izin</th><th class="num">Alpa</th><th>Status</th><th class="right">Aksi</th></tr></thead><tbody>' + d.rows.map(function (x) {
          return '<tr><td class="mut">' + esc(x.nis) + '</td><td class="nm">' + esc(x.nama) + '</td><td>' + esc(x.kelas) + '</td><td class="num">' + x.hadir + '</td><td class="num" style="color:' + ((x.sakit + x.izin) ? 'var(--izin)' : 'inherit') + '">' + (x.sakit + x.izin) + '</td><td class="num" style="color:' + (x.alpa ? 'var(--alpa)' : 'inherit') + ';font-weight:' + (x.alpa ? 700 : 400) + '">' + x.alpa + '</td><td>' + badge(x) + '</td><td class="right nowrap"><button class="icon-btn" data-v="' + esc(x.nis) + '" aria-label="Lihat detail ' + esc(x.nama) + '">' + icon('eye', 18) + '</button><button class="icon-btn" data-d="' + esc(x.nis) + '" aria-label="Unduh rekap ' + esc(x.nama) + '">' + icon('download', 18) + '</button></td></tr>';
        }).join('') + '</tbody></table></div>' : U.empty('Tidak ada data', 'Tidak ada siswa yang cocok dengan filter, atau belum ada absensi bulan ini.');
        const per = d.per, dari = d.total ? (d.halaman - 1) * per + 1 : 0, sampai = Math.min(d.total, d.halaman * per);
        $('#rpg', root).innerHTML = d.total ? '<div class="row between wrap" style="padding:0 16px;border-top:1px solid var(--line)"><span class="mut sm">Menampilkan ' + dari + '–' + sampai + ' dari ' + d.total + ' siswa</span>' + U.pager(d.total, d.halaman, per) + '</div>' : '';
        U.bindPager($('#rpg', root), function (p) { f.halaman = p; muat(); });
        U.$$('[data-v]', root).forEach(function (b) { b.addEventListener('click', function () { detail(b.dataset.v); }); });
        U.$$('[data-d]', root).forEach(function (b) { b.addEventListener('click', function () { ekspor('pdf', b.dataset.d, b); }); });
      };
      async function detail(nis) {
        const m = U.modal({ title: 'Detail kehadiran', size: 'lg', body: U.skeleton(4), buttons: [{ label: 'Tutup' }, { label: 'Unduh PDF', cls: 'primary', onClick: function () { ekspor('pdf', nis); } }] });
        const r = await A.call('rekap.detail', { nis: nis, bulan: f.bulan });
        if (!r.success) { m.body.innerHTML = U.errorBox(r.message); return; }
        const d = r.data, cnt = { Hadir: 0, Sakit: 0, Izin: 0, Alpa: 0 }; d.catatan.forEach(function (c) { cnt[c.status]++; });
        m.body.innerHTML = '<div class="row between wrap" style="margin-bottom:12px"><div><div class="b" style="font-size:16px">' + esc(d.siswa.nama) + '</div><div class="mut sm">NIS ' + esc(d.siswa.nis) + ' • Kelas ' + esc(d.siswa.kelas) + ' • ' + esc(d.bulanIndo) + '</div></div><div class="row gap-s">' + U.chip('Hadir') + ' ' + cnt.Hadir + ' ' + U.chip('Sakit') + ' ' + cnt.Sakit + ' ' + U.chip('Izin') + ' ' + cnt.Izin + ' ' + U.chip('Alpa') + ' ' + cnt.Alpa + '</div></div>' +
          (d.catatan.length ? '<div class="tbl-wrap" style="max-height:50vh"><table class="tbl"><thead><tr><th>Tanggal</th><th>Jam</th><th>Mata Pelajaran</th><th>Status</th><th>Sumber</th></tr></thead><tbody>' + d.catatan.map(function (c) { return '<tr><td>' + esc(U.tgl(c.tanggal)) + '</td><td class="mut">' + esc(c.jam) + '</td><td>' + esc(c.mapel) + '</td><td>' + U.chip(c.status) + '</td><td class="mut">' + (c.sumber === 'M' ? 'Manual' : c.sumber === 'Q' ? 'QR' : 'Kartu') + '</td></tr>'; }).join('') + '</tbody></table></div>' : U.empty('Belum ada catatan', 'Tidak ada absensi bulan ini.'));
      }
      async function ekspor(fmt, nis, btn) {
        const b = btn || $(fmt === 'pdf' ? '#rpdf' : '#rxls', root); U.busy(b, true, 'Menyiapkan…');
        const r = await A.call('rekap.export', Object.assign({}, f, { format: fmt, nis: nis || '' })); U.busy(b, false);
        if (!r.success) { U.toast(r.message, 'error'); return; }
        U.unduhBase64(r.data.base64, r.data.nama, r.data.mime);
        if (fmt === 'xlsx' && /\.csv$/.test(r.data.nama)) U.toast('Excel tidak tersedia saat ini — diunduh sebagai CSV (dapat dibuka di Excel).', 'warn', 5000); else U.toast('Berkas diunduh' + (r.data.driveUrl ? ' dan diarsipkan di Drive.' : '.'), 'success');
      }
      $('#rb', root).addEventListener('change', function (e) { f.bulan = e.target.value; f.halaman = 1; muat(); });
      $('#rk2', root).addEventListener('change', function (e) { f.kelas = e.target.value; f.halaman = 1; muat(); });
      $('#rm', root).addEventListener('change', function (e) { f.mapel = e.target.value; f.halaman = 1; muat(); });
      $('#rc', root).addEventListener('input', U.debounce(function (e) { f.cari = e.target.value.trim(); f.halaman = 1; muat(); }, 350));
      $('#rpdf', root).addEventListener('click', function () { ekspor('pdf'); }); $('#rxls', root).addEventListener('click', function () { ekspor('xlsx'); });
      await muat();
    }
  };
})();
