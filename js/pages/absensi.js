/* absensi.js — input absensi kelas (guru/admin): pilih kelas+mapel, tandai status, scanner barcode/QR/kamera. */
(function () {
  const U = window.UI, A = window.API, esc = U.esc, icon = U.icon, $ = U.$;
  const STATUS = ['Hadir', 'Sakit', 'Izin', 'Alpa'], KODE = { Hadir: 'H', Sakit: 'S', Izin: 'I', Alpa: 'A' };
  let ac = null;
  function beep(ok) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.connect(g); g.connect(ac.destination); o.frequency.value = ok ? 880 : 220; g.gain.value = 0.06; o.start(); o.stop(ac.currentTime + (ok ? 0.09 : 0.25)); } catch (e) { /* abaikan */ } }

  window.Pages.absensi = {
    title: 'Absensi',
    render: async function (root, ctx) {
      const me = ctx.me, admin = me.role === 'ADMIN', today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      const saved = A.store.get('absensiTerakhir') || {};
      let opsi = null, sel = { kelas: ctx.params.kelas || saved.kelas || '', mapel: ctx.params.mapel || saved.mapel || '', tanggal: today }, data = null, lokal = {}, asli = {}, dirty = 0, rantai = Promise.resolve(), stream = null, muatSeq = 0;

      root.innerHTML = '<div class="crumb">Dashboard › <b>Absensi</b></div><div class="page-h"><div><h1>Absensi</h1></div></div><div id="ab-jd"></div>' +
        '<div class="card"><div class="filters"><div class="field"><label for="ab-k">Kelas</label><select class="sel" id="ab-k"></select></div><div class="field"><label for="ab-m">Mata Pelajaran</label><select class="sel" id="ab-m"></select></div><div class="field"><label for="ab-t">Tanggal</label><input class="inp" type="date" id="ab-t" max="' + today + '" value="' + today + '"' + (admin ? '' : ' disabled') + '></div></div></div>' +
        '<div class="row" style="margin:16px 0" id="ab-bar"><label class="scan-in grow">' + icon('scan', 20) + '<input id="ab-s" placeholder="Pindai kartu siswa atau ketik NIS lalu Enter…" autocomplete="off" inputmode="text" aria-label="Pindai kartu atau ketik NIS"><button type="button" class="icon-btn" id="ab-cam" aria-label="Pindai dengan kamera" title="Pindai dengan kamera">' + icon('camera', 20) + '</button></label><button class="btn pink-o" id="ab-all">' + icon('checks', 18) + ' <span class="hide-m">Tandai semua hadir</span></button></div>' +
        '<div id="ab-fb" aria-live="polite"></div><div class="card flush" id="ab-tb">' + U.skeleton(5) + '</div><div class="sticky-foot" id="ab-ft"></div>';

      const fb = function (tipe, teks) { $('#ab-fb', root).innerHTML = teks ? '<div class="scan-fb ' + tipe + '">' + esc(teks) + '</div>' : ''; };
      const hitung = function () { let h = 0, t = 0, b = 0; (data ? data.siswa : []).forEach(function (s) { t++; const v = lokal[s.nis]; if (v === 'Hadir') h++; if (!v) b++; }); return { h: h, t: t, b: b }; };
      const footer = function () {
        const c = hitung(), ro = !data || !data.bolehEdit;
        $('#ab-ft', root).innerHTML = '<div><span class="stat-dot"></span><b>' + c.h + ' dari ' + c.t + ' hadir</b>' + (c.b ? ' <span class="mut sm">• ' + c.b + ' belum ditandai</span>' : '') + (dirty ? ' <span class="pill amber">Belum disimpan</span>' : '') + '</div><button class="btn primary lg" id="ab-save"' + (ro || !dirty ? ' disabled' : '') + '>' + icon('check', 18) + ' Simpan Absensi</button>';
        $('#ab-save', root).addEventListener('click', simpan);
      };
      const hitungDirty = function () { dirty = 0; Object.keys(lokal).forEach(function (n) { if (lokal[n] && lokal[n] !== asli[n]) dirty++; }); };
      const tabel = function () {
        if (!data) return;
        const ro = !data.bolehEdit;
        if (!data.siswa.length) { $('#ab-tb', root).innerHTML = U.empty('Belum ada siswa di kelas ini', 'Tambahkan siswa di Data Master.'); footer(); return; }
        $('#ab-tb', root).innerHTML = (ro ? '<div class="banner blue" style="margin:12px">' + icon('info', 18) + 'Absensi tanggal ini hanya dapat dilihat. Hubungi Tata Usaha untuk koreksi.</div>' : '') +
          '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>No</th><th>Foto</th><th>NIS</th><th>Nama</th><th>Status</th></tr></thead><tbody>' + data.siswa.map(function (s, i) {
            return '<tr data-n="' + esc(s.nis) + '"><td class="mut">' + (i + 1) + '</td><td>' + U.avatar(s.nama, s.foto, 38) + '</td><td class="mut">' + esc(s.nis) + '</td><td class="nm">' + esc(s.nama) + '</td><td><div class="seg' + (ro ? ' ro' : '') + '" role="group" aria-label="Status ' + esc(s.nama) + '">' +
              STATUS.map(function (st) { return '<button type="button" data-s="' + st + '" class="' + KODE[st] + (lokal[s.nis] === st ? ' on' : '') + '" aria-pressed="' + (lokal[s.nis] === st) + '">' + st + '</button>'; }).join('') + '</div></td></tr>';
          }).join('') + '</tbody></table></div>';
        U.hydrate($('#ab-tb', root)); footer();
      };
      const barisSet = function (nis, st) { const tr = $('tr[data-n="' + nis + '"]', root); if (!tr) return; U.$$('.seg button', tr).forEach(function (b) { const on = b.dataset.s === st; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };

      const muat = async function () {
        if (!sel.kelas || !sel.mapel) { $('#ab-tb', root).innerHTML = U.empty('Pilih kelas dan mata pelajaran', 'Daftar siswa akan tampil di sini.'); data = null; footer(); return; }
        const seq = ++muatSeq; $('#ab-tb', root).innerHTML = U.skeleton(5); fb('', '');
        const r = await A.call('absen.kelas', { kelas: sel.kelas, mapel: sel.mapel, tanggal: sel.tanggal });
        if (seq !== muatSeq) return;
        if (!r.success) { $('#ab-tb', root).innerHTML = U.errorBox(r.message, 'ab-r'); $('#ab-r', root).addEventListener('click', muat); data = null; footer(); return; }
        data = r.data; lokal = {}; asli = {}; data.siswa.forEach(function (s) { lokal[s.nis] = s.status; asli[s.nis] = s.status; }); dirty = 0;
        A.store.set('absensiTerakhir', { kelas: sel.kelas, mapel: sel.mapel });
        $('#ab-s', root).disabled = !data.bolehEdit || sel.tanggal !== today; $('#ab-all', root).disabled = !data.bolehEdit; $('#ab-cam', root).disabled = !data.bolehEdit || sel.tanggal !== today;
        tabel();
      };
      const isiMapel = function () {
        const list = (opsi.pasangan[sel.kelas] || []); if (list.indexOf(sel.mapel) < 0) sel.mapel = list[0] || '';
        $('#ab-m', root).innerHTML = list.map(function (m) { return '<option' + (m === sel.mapel ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') || '<option value="">—</option>';
      };

      async function simpan() {
        if (!data || !data.bolehEdit) return;
        const items = data.siswa.filter(function (s) { return lokal[s.nis]; }).map(function (s) { return { nis: s.nis, status: lokal[s.nis] }; });
        const belum = data.siswa.length - items.length;
        if (belum && !(await U.konfirmasi(belum + ' siswa belum ditandai dan tidak akan tercatat. Tetap simpan?', { ok: 'Simpan' }))) return;
        const btn = $('#ab-save', root); U.busy(btn, true, 'Menyimpan…');
        const r = await A.call('absen.simpan', { kelas: sel.kelas, mapel: sel.mapel, tanggal: sel.tanggal, items: items });
        if (!r.success) { U.busy(btn, false); U.toast(r.message, 'error'); return; }
        Object.keys(lokal).forEach(function (n) { asli[n] = lokal[n]; }); dirty = 0; footer(); U.toast(r.message, 'success');
        if (r.data.nq) setTimeout(function () { A.call('notif.drain', {}); }, 400);
      }

      // ---- scan ----
      async function scan(kode, kamera) {
        kode = String(kode || '').trim(); if (!kode) return;
        if (!sel.kelas || !sel.mapel) { fb('no', 'Pilih kelas dan mata pelajaran terlebih dahulu.'); beep(false); return; }
        if (sel.tanggal !== today) { fb('no', 'Pemindaian hanya untuk hari ini.'); beep(false); return; }
        const via = /^\d{4,20}-[A-Za-z0-9]{4}$/.test(kode) ? (kamera ? 'Q' : 'K') : 'M';
        const r = await A.call('absen.scan', { kode: kode, kelas: sel.kelas, mapel: sel.mapel, via: via });
        if (r.success) { const n = r.data.siswa.nis; lokal[n] = 'Hadir'; asli[n] = 'Hadir'; barisSet(n, 'Hadir'); hitungDirty(); footer(); fb('ok', (r.data.sudahAda ? '✓ ' : '✓ ') + r.message); beep(true); const tr = $('tr[data-n="' + n + '"]', root); if (tr) tr.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
        else { fb('no', r.message); beep(false); }
      }
      const antri = function (k, kam) { rantai = rantai.then(function () { return scan(k, kam); }); };

      async function kamera() {
        if (!('BarcodeDetector' in window)) { U.toast('Peramban ini belum mendukung pemindai kamera. Gunakan scanner barcode atau ketik NIS.', 'warn', 5000); return; }
        let det; try { det = new window.BarcodeDetector({ formats: ['qr_code', 'code_128'] }); } catch (e) { U.toast('Pemindai kamera tidak tersedia.', 'warn'); return; }
        const m = U.modal({ title: 'Pindai dengan kamera', size: 'lg', body: '<video id="cv" playsinline muted style="width:100%;border-radius:14px;background:#000;max-height:60vh"></video><div id="cf" class="scan-fb ok hide" style="margin-top:10px"></div><p class="hint" style="margin-top:8px">Arahkan kamera ke QR/barcode kartu. Jendela tetap terbuka untuk memindai siswa berikutnya.</p>', onClose: function () { stop(); } });
        let timer = null, last = '', lastT = 0; const v = $('#cv', m.el);
        const stop = function () { clearInterval(timer); if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } };
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); v.srcObject = stream; await v.play(); } catch (e) { m.close(); U.toast('Kamera tidak dapat diakses. Izinkan akses kamera di pengaturan peramban.', 'error', 5000); return; }
        timer = setInterval(async function () { try { const c = await det.detect(v); if (c.length) { const t = c[0].rawValue, now = Date.now(); if (t !== last || now - lastT > 3000) { last = t; lastT = now; if (navigator.vibrate) navigator.vibrate(40); antri(t, true); const f = $('#cf', m.el); f.classList.remove('hide'); f.textContent = 'Terbaca: ' + t; } } } catch (e) { /* abaikan */ } }, 300);
      }

      // ---- awal ----
      const r = await A.call('absen.opsi', {});
      if (!r.success) { root.innerHTML = U.errorBox(r.message); return; }
      opsi = r.data;
      if (!opsi.kelas.length) { root.innerHTML = '<div class="page-h"><h1>Absensi</h1></div><div class="card">' + U.empty('Belum ada kelas untuk Anda', 'Hubungi Tata Usaha agar jadwal / kelas yang Anda ampu didaftarkan.') + '</div>'; return; }
      if (opsi.kelas.indexOf(sel.kelas) < 0) sel.kelas = opsi.kelas[0];
      $('#ab-k', root).innerHTML = opsi.kelas.map(function (k) { return '<option value="' + esc(k) + '"' + (k === sel.kelas ? ' selected' : '') + '>Kelas ' + esc(k) + '</option>'; }).join(''); isiMapel();
      $('#ab-jd', root).innerHTML = opsi.hariIni.length ? '<div class="row wrap gap-s" style="margin-bottom:16px"><span class="sm mut b">Jadwal hari ini:</span>' + opsi.hariIni.map(function (j) { return '<button class="pill pink" style="border:0;cursor:pointer" data-k="' + esc(j.kelas) + '" data-m="' + esc(j.mapel) + '">' + esc(j.mulai) + ' • ' + esc(j.mapel) + ' (' + esc(j.kelas) + ')</button>'; }).join('') + '</div>' : '';
      U.$$('#ab-jd [data-k]', root).forEach(function (b) { b.addEventListener('click', function () { sel.kelas = b.dataset.k; sel.mapel = b.dataset.m; $('#ab-k', root).value = sel.kelas; isiMapel(); $('#ab-m', root).value = sel.mapel; muat(); }); });

      $('#ab-k', root).addEventListener('change', function (e) { if (dirty && !confirm('Perubahan belum disimpan akan hilang. Lanjutkan?')) { e.target.value = sel.kelas; return; } sel.kelas = e.target.value; isiMapel(); muat(); });
      $('#ab-m', root).addEventListener('change', function (e) { if (dirty && !confirm('Perubahan belum disimpan akan hilang. Lanjutkan?')) { e.target.value = sel.mapel; return; } sel.mapel = e.target.value; muat(); });
      $('#ab-t', root).addEventListener('change', function (e) { sel.tanggal = e.target.value || today; muat(); });
      $('#ab-tb', root).addEventListener('click', function (e) {
        const b = e.target.closest('button[data-s]'); if (!b || !data || !data.bolehEdit) return; const n = b.closest('tr').dataset.n;
        lokal[n] = lokal[n] === b.dataset.s ? '' : b.dataset.s; barisSet(n, lokal[n]); hitungDirty(); footer();
      });
      $('#ab-all', root).addEventListener('click', function () { if (!data) return; data.siswa.forEach(function (s) { if (!lokal[s.nis]) lokal[s.nis] = 'Hadir'; }); hitungDirty(); tabel(); });
      const si = $('#ab-s', root); si.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); const v = si.value; si.value = ''; antri(v, false); } });
      $('#ab-cam', root).addEventListener('click', kamera);
      const guard = function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } }; window.addEventListener('beforeunload', guard);
      await muat(); if (data && data.bolehEdit) si.focus();
      return function () { window.removeEventListener('beforeunload', guard); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); };
    }
  };
})();
