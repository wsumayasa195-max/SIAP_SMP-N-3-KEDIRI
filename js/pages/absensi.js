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
        kode = String(kode || '').trim(); if (!kode) return null;
        const gagal = function (m) { fb('no', m); beep(false); return { ok: false, pesan: m }; };
        if (!sel.kelas || !sel.mapel) return gagal('Pilih kelas dan mata pelajaran terlebih dahulu.');
        if (sel.tanggal !== today) return gagal('Pemindaian hanya untuk hari ini.');
        const via = /^\d{4,20}-[A-Za-z0-9]{4}$/.test(kode) ? (kamera ? 'Q' : 'K') : 'M';
        const r = await A.call('absen.scan', { kode: kode, kelas: sel.kelas, mapel: sel.mapel, via: via });
        if (!r.success) return gagal(r.message);
        const n = r.data.siswa.nis; lokal[n] = 'Hadir'; asli[n] = 'Hadir'; barisSet(n, 'Hadir'); hitungDirty(); footer(); fb('ok', '✓ ' + r.message); beep(true);
        const tr = $('tr[data-n="' + n + '"]', root); if (tr) tr.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return { ok: true, pesan: r.message, nama: r.data.siswa.nama };
      }
      const antri = function (k, kam, cb) { rantai = rantai.then(function () { return scan(k, kam); }).then(function (h) { if (cb && h) cb(h); }); };

      // ---- kamera: BarcodeDetector bawaan bila ada; jika tidak (mis. Chrome Windows/Linux, Firefox) pakai jsQR (dimuat saat dibutuhkan) ----
      let jsqrJanji = null;
      function muatJsQR() {
        if (window.jsQR) return Promise.resolve();
        if (!jsqrJanji) jsqrJanji = new Promise(function (res, rej) { const el = document.createElement('script'); el.src = 'js/vendor/jsqr.js'; el.onload = res; el.onerror = function () { jsqrJanji = null; rej(new Error('gagal memuat')); }; document.head.appendChild(el); });
        return jsqrJanji;
      }
      function pesanKamera(e) {
        const n = e && e.name;
        if (n === 'NotAllowedError' || n === 'SecurityError') return 'Izin kamera ditolak. Klik ikon gembok/kamera di sebelah alamat situs → izinkan Kamera, lalu coba lagi.';
        if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'Kamera tidak ditemukan pada perangkat ini. Gunakan scanner barcode USB atau ketik NIS.';
        if (n === 'NotReadableError' || n === 'AbortError') return 'Kamera sedang dipakai aplikasi lain (mis. Zoom/Meet). Tutup aplikasi itu lalu coba lagi.';
        return 'Kamera tidak dapat diakses: ' + ((e && e.message) || 'kesalahan tidak dikenal') + '.';
      }
      async function kamera() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { U.toast('Kamera hanya dapat dipakai lewat alamat HTTPS (https://…). Gunakan scanner barcode USB atau ketik NIS.', 'warn', 6000); return; }
        let det = null;
        if ('BarcodeDetector' in window) { try { const fm = await window.BarcodeDetector.getSupportedFormats(); if (fm.indexOf('qr_code') >= 0) det = new window.BarcodeDetector({ formats: ['qr_code', 'code_128'].filter(function (x) { return fm.indexOf(x) >= 0; }) }); } catch (e) { det = null; } }
        if (!det) { try { await muatJsQR(); } catch (e) { U.toast('Pemindai QR gagal dimuat. Periksa koneksi internet lalu coba lagi, atau gunakan scanner barcode / ketik NIS.', 'error', 6000); return; } }
        let aktif = true, timer = null, last = '', lastT = 0;
        const stopStream = function () { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } };
        const stop = function () { aktif = false; clearTimeout(timer); stopStream(); };
        const m = U.modal({ title: 'Pindai QR kartu', size: 'lg', onClose: stop, body: '<div class="vf"><video id="cv" playsinline muted autoplay></video><div class="bidik" aria-hidden="true"></div></div><div class="row gap-s wrap" id="cam-bar" style="margin-top:10px"></div><div id="cf" class="scan-fb neutral" style="margin-top:10px" aria-live="polite">Menunggu QR…</div>' +
          '<p class="hint" style="margin-top:8px">Arahkan kamera ke <b>QR Code</b> pada kartu (sisi belakang) atau QR di layar HP siswa. Jarak ±10–20 cm, cahaya cukup, hindari pantulan pada kartu berlaminasi. Seluruh gambar dipindai, QR tidak harus tepat di dalam kotak. Jendela tetap terbuka untuk siswa berikutnya.' + (det ? '' : ' <i>Mode QR — barcode batang pada sisi depan dibaca dengan scanner USB.</i>') + '</p>' });
        const v = $('#cv', m.el), cf = $('#cf', m.el);
        const mulai = async function (deviceId) {
          stopStream(); const lokasi = deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: 'environment' } };
          stream = await navigator.mediaDevices.getUserMedia({ video: Object.assign({ width: { ideal: 1280 }, height: { ideal: 720 } }, lokasi), audio: false }); v.srcObject = stream; await v.play();
        };
        try { await mulai(); } catch (e) { m.close(); U.toast(pesanKamera(e), 'error', 7000); return; }
        try { const dv = (await navigator.mediaDevices.enumerateDevices()).filter(function (d) { return d.kind === 'videoinput'; }); if (dv.length > 1) { const cur = stream && stream.getVideoTracks()[0] && stream.getVideoTracks()[0].getSettings().deviceId; $('#cam-bar', m.el).innerHTML = '<label class="sm mut" for="cam-sel">Kamera:</label><select class="sel" id="cam-sel" style="width:auto;min-height:36px;padding:4px 32px 4px 10px">' + dv.map(function (d, i) { return '<option value="' + esc(d.deviceId) + '"' + (d.deviceId === cur ? ' selected' : '') + '>' + esc(d.label || 'Kamera ' + (i + 1)) + '</option>'; }).join('') + '</select>'; $('#cam-sel', m.el).addEventListener('change', async function (e) { try { await mulai(e.target.value); } catch (er) { U.toast(pesanKamera(er), 'error', 6000); } }); } } catch (e) { /* abaikan */ }
        const kanvas = document.createElement('canvas'), c2 = kanvas.getContext('2d', { willReadFrequently: true });
        const baca = async function () {
          if (!aktif) return;
          try {
            if (v.readyState >= 2 && v.videoWidth) {
              let teks = '';
              if (det) { const c = await det.detect(v); if (c.length) teks = c[0].rawValue; }
              else { const sk = Math.min(1, 960 / v.videoWidth); kanvas.width = Math.round(v.videoWidth * sk); kanvas.height = Math.round(v.videoHeight * sk); c2.drawImage(v, 0, 0, kanvas.width, kanvas.height); const im = c2.getImageData(0, 0, kanvas.width, kanvas.height), q = window.jsQR(im.data, im.width, im.height, { inversionAttempts: 'dontInvert' }); if (q) teks = q.data; }
              const now = Date.now();
              if (teks && (teks !== last || now - lastT > 3000)) { last = teks; lastT = now; if (navigator.vibrate) navigator.vibrate(40); cf.className = 'scan-fb neutral'; cf.textContent = 'Terbaca, memproses…'; antri(teks, true, function (h) { cf.className = 'scan-fb ' + (h.ok ? 'ok' : 'no'); cf.textContent = (h.ok ? '✓ ' : '✕ ') + h.pesan; }); }
            }
          } catch (e) { if (det) { det = null; try { await muatJsQR(); } catch (er) { /* abaikan */ } } }   // detektor bawaan gagal → pakai jsQR
          if (aktif) timer = setTimeout(baca, det ? 250 : 170);
        };
        baca();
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
