/* scan.js — halaman siswa: tunjukkan QR pribadi ke scanner kelas, lihat status absensi terakhir. */
(function () {
  const U = window.UI, A = window.API, esc = U.esc, icon = U.icon, $ = U.$;
  window.Pages.scan = {
    title: 'Scan Absen',
    render: async function (root) {
      root.innerHTML = '<div style="max-width:440px;margin:0 auto"><div class="center" style="margin:6px 0 18px"><h1>Tunjukkan QR atau Kartu</h1><p class="mut">Pindai di scanner kelas</p></div><div id="sq">' + U.skeleton(4) + '</div><div id="ss" style="margin-top:16px"></div><div id="sl" style="margin-top:12px"></div></div>';
      const r = await A.call('kartu.saya', {});
      if (!r.success) { $('#sq', root).innerHTML = U.errorBox(r.message); return; }
      const k = r.data.kartu;
      if (k.status === 'Hilang') { $('#sq', root).innerHTML = '<div class="banner red">' + icon('alert', 18) + 'Kartu Anda ditandai hilang sehingga QR tidak aktif. Ambil kartu pengganti di Tata Usaha.</div>'; return; }
      $('#sq', root).innerHTML = '<div class="qrbox">' + window.Barcode.qr(k.kode) + '<h3>' + esc(k.nama) + '</h3><div class="mut sm">NIS: ' + esc(k.nis) + ' • Kelas ' + esc(k.kelas) + '</div></div><p class="hint center" style="margin-top:10px">Naikkan kecerahan layar agar QR mudah dibaca. Jangan bagikan QR ini kepada siapa pun.</p>';
      const warna = { Hadir: ['okbox', 'check'], Sakit: ['okbox amber', 'alert'], Izin: ['okbox amber', 'alert'], Alpa: ['okbox red', 'ban'] };
      let timer = null;
      const poll = async function () {
        if (document.hidden) return; const x = await A.call('absen.terakhir', {}, { noRetry: true }); if (!x.success) return;
        const t = x.data.terakhir, box = $('#ss', root); if (!box) return;
        box.innerHTML = t ? '<div class="okbox" style="' + (t.status === 'Hadir' ? '' : t.status === 'Alpa' ? 'background:var(--alpa-bg);color:#991B1B' : 'background:var(--izin-bg);color:#854D0E') + '">' + icon(t.status === 'Hadir' ? 'check' : 'alert', 24) + '<span>Absensi tercatat untuk ' + esc(t.mapel) + ' pukul ' + esc(t.jam) + ' — ' + esc(t.status) + '</span></div>' : '<div class="okbox neutral">' + icon('clock', 22) + '<span>Belum ada absensi tercatat hari ini.</span></div>';
        $('#sl', root).innerHTML = x.data.hariIni.length > 1 ? '<div class="card"><h3 style="margin-bottom:6px">Hari ini</h3>' + x.data.hariIni.map(function (h) { return '<div class="list-i"><div class="grow">' + esc(h.mapel) + '</div><span class="mut sm">' + esc(h.jam) + '</span>' + U.chip(h.status) + '</div>'; }).join('') + '</div>' : '';
      };
      await poll(); timer = setInterval(poll, 8000);
      return function () { clearInterval(timer); };
    }
  };
})();
