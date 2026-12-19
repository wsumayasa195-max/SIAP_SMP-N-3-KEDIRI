/* notifikasi.js — notifikasi WhatsApp/Email: pemantauan, blast per batch, konfigurasi. */
(function () {
  const U = window.UI, A = window.API, esc = U.esc, icon = U.icon, $ = U.$;
  const VARS_EVENT = '{nama} {namaSiswa} {kelas} {mapel} {tanggal} {jam} {status} {institusi}';
  const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  window.Pages.notifikasi = {
    title: 'Notifikasi',
    render: async function (root, ctx) {
      let tab = ['terkirim', 'gagal', 'blast', 'konfigurasi'].indexOf(ctx.sub) >= 0 ? ctx.sub : 'terkirim', stat = null; const running = {};
      root.innerHTML = '<div class="page-h"><div><h1>Notifikasi</h1><p>Peringatan kehadiran otomatis untuk orang tua &amp; wali, serta blast WhatsApp.</p></div><div class="tabs" role="tablist" id="nt"></div></div><div id="nb"></div>';
      const tabs = function () {
        $('#nt', root).innerHTML = [['terkirim', 'Terkirim', stat ? stat.hitung.Terkirim : null], ['gagal', 'Gagal', stat ? stat.hitung.Gagal : null], ['blast', 'Blast WA'], ['konfigurasi', 'Konfigurasi']].map(function (t) {
          return '<button role="tab" data-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + (t[2] != null ? ' <span class="n">' + t[2] + '</span>' : '') + '</button>';
        }).join('');
        U.$$('#nt button', root).forEach(function (b) { b.addEventListener('click', function () { tab = b.dataset.t; history.replaceState(null, '', '#/notifikasi/' + tab); tabs(); tampil(); }); });
      };
      const tampil = function () { const b = $('#nb', root); b.innerHTML = U.skeleton(4); ({ terkirim: lihat, gagal: lihat, blast: blast, konfigurasi: konfig })[tab](b); };

      // ---------------------------------------------------- terkirim / gagal
      async function lihat(b) {
        const gagal = tab === 'gagal', [q, s] = await Promise.all([A.call('notif.queue', { event: 'otomatis', status: gagal ? 'Gagal' : 'Terkirim' }), A.call('notif.stats', {})]);
        if (!q.success) { b.innerHTML = U.errorBox(q.message); return; }
        const st = s.success ? s.data : { terkirimHariIni: 0, perluUlang: 0, antri: 0, terakhir: '-' }, cfg = await A.call('notif.config', {});
        const off = cfg.success && !cfg.data.waAktif && !cfg.data.emailAktif;
        b.innerHTML = (off ? '<div class="banner">' + icon('alert', 18) + 'Notifikasi otomatis belum aktif — orang tua belum menerima pesan.<button class="btn sm" id="ko">Buka Konfigurasi</button></div>' : '') +
          '<div class="grid g3" style="margin-bottom:20px"><div class="card row"><span class="kpi-ic m-mint">' + icon('message', 22) + '</span><div><div class="sm mut">Terkirim Hari Ini</div><div class="kpi-v" style="font-size:26px">' + st.terkirimHariIni + '</div></div></div>' +
          '<div class="card row"><span class="kpi-ic m-pink">' + icon('alert', 22) + '</span><div><div class="sm mut">Perlu Diulang</div><div class="kpi-v" style="font-size:26px;color:var(--alpa)">' + st.perluUlang + '</div></div></div>' +
          '<div class="card row"><span class="kpi-ic m-lav">' + icon('clock', 22) + '</span><div class="grow"><div class="sm mut">Sinkron Terakhir</div><div class="kpi-v" style="font-size:26px">' + esc(st.terakhir) + (st.terakhir !== '-' ? ' <span class="sm mut" style="font-family:var(--font-b)">' + U.zona() + '</span>' : '') + '</div></div></div></div>' +
          '<div class="row between wrap" style="margin-bottom:12px"><h3>' + (gagal ? 'Gagal terkirim' : 'Riwayat terkirim') + '</h3><div class="row gap-s">' + (gagal && q.data.rows.length ? '<button class="btn sm primary" id="ku">' + icon('refresh', 16) + ' Ulangi semua</button>' : '') + (st.antri ? '<button class="btn sm" id="kp">' + icon('send', 16) + ' Proses ' + st.antri + ' antrean</button>' : '') + '</div></div>' +
          (q.data.rows.length ? '<div class="stack">' + q.data.rows.slice(0, 100).map(function (r) {
            const wa = r.kanal === 'WA', i = r.info || {}, tone = i.status === 'Alpa' ? 'red' : 'amber';
            return '<div class="notif-i' + (gagal ? ' fail' : '') + '"><span class="notif-ic ' + (gagal ? 'm-pink' : wa ? 'm-mint' : 'm-lav') + '">' + icon(wa ? 'message' : 'mail', 22) + '</span><div class="grow"><div class="row gap-s wrap"><b style="font-family:var(--font-h);font-size:16px">' + esc(i.siswa || r.nama || r.eventLabel) + '</b>' + (i.status ? U.pill(i.status, i.status === 'Alpa' ? 'red' : i.status === 'Kartu pengganti' ? 'blue' : 'amber') : '') + '</div><div class="sm mut">' + (i.kelas ? 'Kelas ' + esc(i.kelas) + ' • ' : '') + (i.nis ? 'NIS ' + esc(i.nis) + ' • ' : '') + (gagal ? '<span style="color:var(--alpa)">Gagal: ' + esc(r.respon || 'tidak diketahui') + '</span> (' + esc(r.tujuanTampil) + ')' : 'Dikirim ke ' + esc(r.tujuanTampil)) + '</div></div>' +
              '<div class="right sm"><div class="mut nowrap">' + icon('clock', 14) + ' ' + esc(String(r.dikirim || r.dibuat).slice(5, 16)) + '</div>' + (gagal ? '<button class="btn sm ghost" data-r="' + esc(r.id) + '">' + icon('refresh', 14) + ' Ulangi</button>' : '<div style="color:var(--hadir);font-weight:600">' + icon('checks', 14) + ' Terkirim</div>') + '</div></div>';
          }).join('') + '</div>' : '<div class="card">' + U.empty(gagal ? 'Tidak ada yang gagal' : 'Belum ada notifikasi', gagal ? 'Semua pesan terkirim dengan baik.' : 'Notifikasi muncul di sini saat guru mencatat siswa Alpa/Sakit/Izin.') + '</div>');
        const ko = $('#ko', b); if (ko) ko.addEventListener('click', function () { tab = 'konfigurasi'; tabs(); tampil(); });
        const ku = $('#ku', b); if (ku) ku.addEventListener('click', async function () { const r = await A.call('notif.retry', {}); U.toast(r.message, r.success ? 'success' : 'error'); if (r.success) await A.call('notif.processNow', {}); tampil(); });
        const kp = $('#kp', b); if (kp) kp.addEventListener('click', async function () { U.busy(kp, true, 'Memproses…'); const r = await A.call('notif.processNow', {}); U.toast(r.message, r.success ? 'success' : 'error'); tampil(); });
        U.$$('[data-r]', b).forEach(function (x) { x.addEventListener('click', async function () { const r = await A.call('notif.retry', { ids: [x.dataset.r] }); U.toast(r.message, r.success ? 'success' : 'error'); if (r.success) await A.call('notif.processNow', {}); tampil(); }); });
        const h = await A.call('notif.queue', {}); if (h.success) { stat = h.data; tabsCounts(); }
      }
      const tabsCounts = function () { U.$$('#nt button', root).forEach(function (b) { const n = $('.n', b); if (!n || !stat) return; if (b.dataset.t === 'terkirim') n.textContent = stat.hitung.Terkirim; if (b.dataset.t === 'gagal') n.textContent = stat.hitung.Gagal; }); };

      // ---------------------------------------------------- blast
      async function blast(b) {
        const [cfg, kel] = await Promise.all([A.call('notif.config', {}), A.call('kartu.list', {})]);
        const c = cfg.success ? cfg.data : { waAktif: false, batchDefault: 20, jeda: '5' }, kelas = kel.success ? kel.data.kelas : [], preset = A.store.get('blastIds') || [];
        b.innerHTML = (!c.waAktif ? '<div class="banner">' + icon('alert', 18) + 'WhatsApp belum aktif. Isi token Fonnte dan nyalakan saklar di tab Konfigurasi.<button class="btn sm" id="bk">Konfigurasi</button></div>' : '') +
          '<div class="grid g-main"><div class="card"><div class="card-h"><h2>Blast baru</h2></div><div class="col">' +
          '<div class="field"><label for="bj">Judul (internal)</label><input class="inp" id="bj" placeholder="mis. Pengumuman libur semester" maxlength="100"></div>' +
          '<div class="filters"><div class="field"><label for="bs">Sasaran</label><select class="sel" id="bs"><option value="ortu">Semua orang tua</option><option value="kelas">Orang tua per kelas</option><option value="guru">Semua guru</option>' + (preset.length ? '<option value="pilih" selected>' + preset.length + ' kontak terpilih dari CRM</option>' : '') + '<option value="manual">Tempel nomor manual</option></select></div><div class="field hide" id="bkw"><label for="bk2">Kelas</label><select class="sel" id="bk2">' + kelas.map(function (k) { return '<option value="' + esc(k) + '">Kelas ' + esc(k) + '</option>'; }).join('') + '</select></div></div>' +
          '<div class="field hide" id="bmw"><label for="bm">Nomor (satu per baris: <code>0812xxxx|Nama</code>)</label><textarea class="ta" id="bm" placeholder="081234567890|Bu Ani"></textarea></div><div id="ba" class="row wrap gap-s"></div>' +
          '<div class="field"><label for="bp">Isi pesan</label><textarea class="ta" id="bp" maxlength="1500" style="min-height:130px" placeholder="Yth. Bapak/Ibu {nama}, …"></textarea><div class="row between"><div class="row wrap gap-s" id="bv">' + ['{nama}', '{siswa}', '{kelas}', '{institusi}', '{link}'].map(function (v) { return '<button type="button" class="pill purple" style="border:0;cursor:pointer" data-v="' + v + '">' + v + '</button>'; }).join('') + '</div><span class="hint" id="bc">0/1500</span></div></div>' +
          '<div class="filters"><div class="field"><label>Ukuran batch</label><div class="seg" id="bb" role="group">' + [10, 20, 50].map(function (n) { return '<button type="button" data-n="' + n + '" class="' + (Number(c.batchDefault) === n ? 'on H' : '') + '">' + n + '</button>'; }).join('') + '</div></div><div class="field"><label for="bje">Jeda antarpesan (detik)</label><input class="inp" id="bje" value="' + esc(c.jeda) + '" placeholder="5 atau 3-8"></div></div>' +
          '<label class="row" style="gap:8px"><input type="checkbox" class="chk" id="bskip" checked> <span class="sm">Lewati nomor yang terdeteksi <b>tidak terdaftar WhatsApp</b></span></label>' +
          '<div class="banner blue" style="margin:0">' + icon('info', 18) + '<span class="sm">Pesan dikirim bertahap per batch agar akun WhatsApp aman dari pemblokiran. Gunakan bahasa sopan &amp; relevan; jangan mengirim spam.</span></div>' +
          '<button class="btn primary lg" id="bgo"' + (c.waAktif ? '' : ' disabled') + '>' + icon('send', 18) + ' Buat &amp; mulai blast</button></div></div>' +
          '<div class="col" style="gap:20px"><div class="card"><div class="card-h"><h3>Pratinjau pesan</h3></div><div id="bpv" class="sm" style="background:#DCF8C6;border-radius:12px;padding:12px;white-space:pre-wrap;min-height:60px;color:#1f2d1f">Ketik pesan untuk melihat pratinjau…</div></div></div></div>' +
          '<div class="card" style="margin-top:20px"><div class="card-h"><h2>Riwayat blast</h2><button class="btn sm" id="br">' + icon('refresh', 14) + ' Segarkan</button></div><div id="bl">' + U.skeleton(3) + '</div></div>';
        let batch = Number(c.batchDefault) || 20, aud = null, pen = [];
        const ke = $('#bk', b); if (ke) ke.addEventListener('click', function () { tab = 'konfigurasi'; tabs(); tampil(); });
        const hitung = async function () {
          const s = $('#bs', b).value; $('#bkw', b).classList.toggle('hide', s !== 'kelas'); $('#bmw', b).classList.toggle('hide', s !== 'manual');
          const q = s === 'ortu' ? { segmen: 'Orang Tua' } : s === 'kelas' ? { segmen: 'Orang Tua', kelas: $('#bk2', b).value } : s === 'guru' ? { segmen: 'Guru' } : s === 'pilih' ? { ids: preset } : { sumber: 'manual', teks: $('#bm', b).value };
          if (s !== 'manual') await A.call('crm.sync', {});
          const r = await A.call('wa.audience', q); if (!r.success) { $('#ba', b).innerHTML = '<span class="errt">' + esc(r.message) + '</span>'; return; }
          aud = r.data; const g = aud.ringkas; pen = aud.rows;
          $('#ba', b).innerHTML = U.pill(g.valid + ' nomor valid', 'green') + (g.tidakValid ? U.pill(g.tidakValid + ' tidak valid', 'red') : '') + (g.ganda ? U.pill(g.ganda + ' ganda', 'amber') : '') + (g.optOut ? U.pill(g.optOut + ' opt-out', 'amber') : '') + (g.tidakTerdaftarWA ? U.pill(g.tidakTerdaftarWA + ' bukan WA', 'red') : '') + U.pill(g.terdaftarWA + ' terdaftar WA', 'blue');
          pratinjau();
        };
        const pratinjau = function () { const t = $('#bp', b).value, p = pen.find(function (x) { return x.valid; }) || { vars: { nama: 'Bapak/Ibu' } }; $('#bc', b).textContent = t.length + '/1500'; $('#bpv', b).textContent = t ? t.replace(/\{(\w+)\}/g, function (m, k) { return k === 'institusi' ? (window.App.sekolah()) : (p.vars && p.vars[k]) || (k === 'link' ? '' : '[' + k + ']'); }) : 'Ketik pesan untuk melihat pratinjau…'; };
        $('#bs', b).addEventListener('change', hitung); $('#bk2', b).addEventListener('change', hitung); $('#bm', b).addEventListener('input', U.debounce(hitung, 500)); $('#bp', b).addEventListener('input', pratinjau);
        U.$$('#bv [data-v]', b).forEach(function (x) { x.addEventListener('click', function () { const t = $('#bp', b), p = t.selectionStart || t.value.length; t.value = t.value.slice(0, p) + x.dataset.v + t.value.slice(p); t.focus(); pratinjau(); }); });
        U.$$('#bb button', b).forEach(function (x) { x.addEventListener('click', function () { batch = Number(x.dataset.n); U.$$('#bb button', b).forEach(function (y) { y.classList.toggle('on', y === x); y.classList.toggle('H', y === x); }); }); });
        $('#bgo', b).addEventListener('click', async function (e) {
          const btn = e.currentTarget, skip = $('#bskip', b).checked, kirim = pen.filter(function (p) { return p.valid && !p.ganda && !p.optOut && !(skip && p.statusWA === 'Tidak Terdaftar'); });
          if (!$('#bp', b).value.trim()) { U.toast('Isi pesan terlebih dahulu.', 'warn'); return; } if (!kirim.length) { U.toast('Tidak ada penerima valid.', 'warn'); return; }
          if (!(await U.konfirmasi('Kirim pesan ke ' + kirim.length + ' penerima dalam ' + Math.ceil(kirim.length / batch) + ' batch?', { ok: 'Mulai blast' }))) return;
          U.busy(btn, true, 'Membuat…'); const r = await A.call('wa.blastCreate', { judul: $('#bj', b).value, pesan: $('#bp', b).value, penerima: kirim, ukuranBatch: batch, jeda: $('#bje', b).value || '5', sasaran: $('#bs', b).selectedOptions[0].textContent }); U.busy(btn, false);
          if (!r.success) { U.toast(r.message, 'error'); return; } U.toast(r.message, 'success'); A.store.del('blastIds'); daftar(true, r.data.blastId);
        });
        $('#br', b).addEventListener('click', function () { daftar(); });
        const daftar = async function (mulai, id) {
          const r = await A.call('wa.blastList', {}); const bl = $('#bl', b); if (!bl) return; if (!r.success) { bl.innerHTML = U.errorBox(r.message); return; }
          bl.innerHTML = r.data.rows.length ? r.data.rows.map(function (x) {
            return '<div class="list-i" style="align-items:center"><div class="grow"><div class="row gap-s wrap"><b>' + esc(x.judul) + '</b>' + U.pill(x.status, x.status === 'Selesai' ? 'green' : x.status === 'Berjalan' ? 'blue' : 'amber') + '</div><div class="sm mut">' + esc(x.sasaran) + ' • ' + esc(String(x.tanggal).slice(0, 16)) + ' • batch ' + x.ukuranBatch + '</div><div class="progress" style="margin:8px 0 4px"><i style="width:' + x.persen + '%"></i></div><div class="sm"><span style="color:var(--hadir)">' + x.terkirim + ' terkirim</span> • <span style="color:var(--alpa)">' + x.gagal + ' gagal</span> • ' + x.sisa + ' sisa dari ' + x.total + '</div></div>' +
              (x.status === 'Berjalan' ? '<div class="col" style="gap:6px"><button class="btn sm primary" data-auto="' + esc(x.id) + '">' + (running[x.id] ? 'Jeda' : 'Jalankan') + '</button><button class="btn sm" data-one="' + esc(x.id) + '">1 batch</button><button class="btn sm danger" data-stop="' + esc(x.id) + '">Hentikan</button></div>' : '') + '</div>';
          }).join('') : U.empty('Belum ada blast', 'Blast yang Anda buat akan tampil di sini beserta progresnya.');
          U.$$('[data-one]', bl).forEach(function (x) { x.addEventListener('click', async function () { U.busy(x, true, '…'); const p = await A.call('wa.blastProcess', { blastId: x.dataset.one }); U.toast(p.message, p.success ? 'success' : 'error'); daftar(); }); });
          U.$$('[data-stop]', bl).forEach(function (x) { x.addEventListener('click', async function () { if (!(await U.konfirmasi('Hentikan blast ini? Pesan yang belum terkirim dibatalkan.', { bahaya: true, ok: 'Hentikan' }))) return; running[x.dataset.stop] = false; const p = await A.call('wa.blastStop', { blastId: x.dataset.stop }); U.toast(p.message, p.success ? 'success' : 'error'); daftar(); }); });
          U.$$('[data-auto]', bl).forEach(function (x) { x.addEventListener('click', function () { if (running[x.dataset.auto]) { running[x.dataset.auto] = false; daftar(); } else jalan(x.dataset.auto); }); });
          if (mulai && id) jalan(id);
        };
        const jalan = async function (id) {
          if (running[id]) return; running[id] = true; daftar();
          while (running[id] && $('#bl', b)) { const p = await A.call('wa.blastProcess', { blastId: id }); if (!p.success || !p.data || p.data.status !== 'Berjalan' || p.data.sisa === 0) { running[id] = false; break; } const l = $('#bl', b); if (!l) break; await daftar(); await sleep(2500); }
          running[id] = false; if ($('#bl', b)) daftar();
        };
        await hitung(); daftar();
      }

      // ---------------------------------------------------- konfigurasi
      async function konfig(b) {
        const r = await A.call('notif.config', {}); if (!r.success) { b.innerHTML = U.errorBox(r.message); return; }
        const c = r.data, tg = function (id, on, label) { return '<label class="row between" style="padding:6px 0"><span>' + label + '</span><span class="sw"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><i></i></span></label>'; };
        b.innerHTML = '<div class="grid g2"><div class="card"><div class="card-h"><div class="row"><span class="kpi-ic m-mint">' + icon('message', 22) + '</span><div><h2>WhatsApp (Fonnte)</h2><p>Pengiriman pesan otomatis &amp; blast</p></div></div></div><div class="col">' +
          '<div class="field"><label for="ft">Token Fonnte</label><input class="inp" id="ft" type="password" autocomplete="off" placeholder="' + (c.tokenAda ? 'Tersimpan: ' + esc(c.token) + ' — isi untuk mengganti' : 'Tempel token perangkat Fonnte') + '"><span class="hint">Token disimpan aman di server (Script Properties) dan tidak pernah ditampilkan utuh.</span></div>' +
          tg('fw', c.waAktif, '<b>Aktifkan notifikasi WhatsApp</b>') + '<div class="row wrap gap-s"><button class="btn sm" id="fd">' + icon('phone', 14) + ' Cek perangkat</button>' + (c.tokenAda ? '<button class="btn sm danger" id="fh">Hapus token</button>' : '') + '</div><div id="fdr"></div>' +
          '<div class="field"><label for="fn">Kirim pesan tes ke nomor</label><div class="row"><input class="inp" id="fn" placeholder="0812xxxxxxxx" inputmode="tel"><button class="btn" id="fk">Kirim</button></div></div></div></div>' +
          '<div class="card"><div class="card-h"><div class="row"><span class="kpi-ic m-lav">' + icon('mail', 22) + '</span><div><h2>Email</h2><p>' + (c.kuotaEmail != null ? 'Sisa kuota email harian: ' + c.kuotaEmail : 'Kuota email harian dibatasi Google') + '</p></div></div></div><div class="col">' +
          tg('fe', c.emailAktif, '<b>Aktifkan notifikasi Email</b>') + '<div class="field"><label for="fp">Nama pengirim</label><input class="inp" id="fp" value="' + esc(c.namaPengirim) + '" maxlength="80"></div><div class="field"><label for="fm">Kirim email tes ke</label><div class="row"><input class="inp" id="fm" type="email" placeholder="nama@email.com"><button class="btn" id="fx">Kirim</button></div></div>' +
          '<div class="banner blue" style="margin:0">' + icon('info', 18) + '<span class="sm">Email menjadi cadangan; kuota Gmail terbatas (±100/hari akun gratis). Gunakan WhatsApp sebagai kanal utama.</span></div></div></div></div>' +
          '<div class="card" style="margin-top:20px"><div class="card-h"><div><h2>Matriks notifikasi</h2><p>Pilih kanal per kejadian dan sesuaikan isi pesan. Variabel: <code>' + esc(VARS_EVENT) + '</code></p></div></div>' +
          c.matriks.map(function (m) { return '<div style="border-top:1px solid var(--line2);padding:14px 0"><div class="row between wrap"><b>' + esc(m.label) + '</b><div class="row gap-l"><label class="row gap-s"><span class="sm">WhatsApp</span><span class="sw"><input type="checkbox" data-w="' + m.kode + '"' + (m.wa ? ' checked' : '') + '><i></i></span></label><label class="row gap-s"><span class="sm">Email</span><span class="sw"><input type="checkbox" data-e="' + m.kode + '"' + (m.email ? ' checked' : '') + '><i></i></span></label></div></div>' +
            '<details style="margin-top:8px"><summary class="sm b" style="cursor:pointer;color:var(--mag-d)">Ubah isi pesan</summary><div class="col" style="margin-top:10px"><div class="field"><label>Subjek email</label><input class="inp" data-s="' + m.kode + '" value="' + esc(m.subjek) + '"></div><div class="field"><label>Pesan</label><textarea class="ta" data-p="' + m.kode + '" style="min-height:130px">' + esc(m.pesan) + '</textarea></div><button class="btn sm" data-reset="' + m.kode + '">Kembalikan ke bawaan</button></div></details></div>'; }).join('') + '</div>' +
          '<div class="card" style="margin-top:20px"><div class="card-h"><h2>Umum</h2></div><div class="filters"><div class="field"><label for="fb">Ukuran batch bawaan</label><select class="sel" id="fb">' + [10, 20, 50].map(function (n) { return '<option' + (Number(c.batchDefault) === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div><div class="field"><label for="fj">Jeda antarpesan (detik)</label><input class="inp" id="fj" value="' + esc(c.jeda) + '" placeholder="5 atau 3-8"></div><div class="field" style="grid-column:span 2"><label for="fa">Alamat aplikasi (untuk variabel {link})</label><input class="inp" id="fa" value="' + esc(c.appUrl) + '" placeholder="https://username.github.io/siap/"></div></div>' + tg('fo', c.deteksiOtomatis, 'Cek otomatis nomor kontak baru terdaftar WhatsApp') +
          '<div class="row between wrap" style="margin-top:12px"><span class="sm mut">' + (c.trigger ? '<span style="color:var(--hadir)">●</span> Pemroses antrean otomatis aktif (tiap 1 menit)' : '<span style="color:var(--alpa)">●</span> Pemroses antrean belum terpasang — jalankan setupAppEnvironment()') + '</span><button class="btn primary" id="fs">Simpan konfigurasi</button></div></div>';
        const def = {}; c.matriks.forEach(function (m) { def[m.kode] = m; });
        U.$$('[data-reset]', b).forEach(function (x) { x.addEventListener('click', function () { const m = def[x.dataset.reset]; $('[data-s="' + m.kode + '"]', b).value = m.subjekDefault; $('[data-p="' + m.kode + '"]', b).value = m.pesanDefault; U.toast('Dikembalikan ke teks bawaan. Klik Simpan untuk menerapkan.', 'info'); }); });
        $('#fd', b).addEventListener('click', async function (e) { U.busy(e.currentTarget, true, 'Memeriksa…'); const x = await A.call('wa.device', {}); U.busy(e.currentTarget, false); $('#fdr', b).innerHTML = x.success ? '<div class="okbox" style="font-size:13px">' + icon('check', 18) + '<span>' + esc(x.data.nama || '') + ' • ' + esc(x.data.nomor || '') + ' • ' + esc(x.data.status || '') + (x.data.paket ? ' • paket ' + esc(x.data.paket) : '') + '</span></div>' : '<div class="scan-fb no">' + esc(x.message) + '</div>'; });
        const fh = $('#fh', b); if (fh) fh.addEventListener('click', async function () { if (!(await U.konfirmasi('Hapus token Fonnte? Notifikasi WhatsApp akan berhenti.', { bahaya: true, ok: 'Hapus' }))) return; const x = await A.call('notif.configSave', { token: '__HAPUS__', waAktif: false }); U.toast(x.message, x.success ? 'success' : 'error'); konfig(b); });
        $('#fk', b).addEventListener('click', async function (e) { U.busy(e.currentTarget, true); const x = await A.call('wa.test', { nomor: $('#fn', b).value }); U.busy(e.currentTarget, false); U.toast(x.message, x.success ? 'success' : 'error'); });
        $('#fx', b).addEventListener('click', async function (e) { U.busy(e.currentTarget, true); const x = await A.call('email.test', { email: $('#fm', b).value }); U.busy(e.currentTarget, false); U.toast(x.message, x.success ? 'success' : 'error'); });
        $('#fs', b).addEventListener('click', async function (e) {
          const mx = {}; c.matriks.forEach(function (m) { mx[m.kode] = { wa: $('[data-w="' + m.kode + '"]', b).checked, email: $('[data-e="' + m.kode + '"]', b).checked, subjek: $('[data-s="' + m.kode + '"]', b).value, pesan: $('[data-p="' + m.kode + '"]', b).value }; });
          const body = { waAktif: $('#fw', b).checked, emailAktif: $('#fe', b).checked, namaPengirim: $('#fp', b).value, batchDefault: Number($('#fb', b).value), jeda: $('#fj', b).value, appUrl: $('#fa', b).value, deteksiOtomatis: $('#fo', b).checked, matriks: mx }; if ($('#ft', b).value.trim()) body.token = $('#ft', b).value.trim();
          U.busy(e.currentTarget, true, 'Menyimpan…'); const x = await A.call('notif.configSave', body); U.busy(e.currentTarget, false); U.toast(x.message, x.success ? 'success' : 'error'); if (x.success) konfig(b);
        });
      }

      tabs(); tampil();
      return function () { Object.keys(running).forEach(function (k) { running[k] = false; }); };
    }
  };
})();
