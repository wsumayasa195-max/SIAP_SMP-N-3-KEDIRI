/* kartu.js — kartu pelajar (digital & cetak), halaman Cetak Kartu (admin), Kartu Saya (siswa). */
(function () {
  const U = window.UI, A = window.API, esc = U.esc, icon = U.icon, $ = U.$;
  const TONE = { 'Belum dicetak': '', 'Sudah dicetak': 'green', 'Hilang': 'red', 'Diganti': 'blue' };

  const Kartu = {
    html: function (k, sekolah, tahun, opt) {
      opt = opt || {};
      let bc = ''; try { bc = window.Barcode.svg(k.kode, { tinggi: 44, modul: 1.6, tanpaTeks: true }); } catch (e) { bc = ''; }
      return '<div class="idcard" data-nis="' + esc(k.nis) + '"><div class="ih"><img src="logo.svg" alt=""><div><b>KARTU PELAJAR</b><span style="font-size:2.6cqw;color:#B7C6EE">' + esc(sekolah || '') + '</span></div><em>SIAP' + (tahun ? ' • ' + esc(tahun) : '') + '</em></div>' +
        '<div class="ib"><div class="ph"><span>' + esc(U.inisial(k.nama)) + '</span>' + (k.foto ? '<img alt="" hidden data-foto="' + esc(k.foto) + '">' : '') + '</div><div class="grow"><div class="nm">' + esc(k.nama) + '</div><div class="kl">Kelas ' + esc(k.kelas) + '</div><div class="ni">NIS<b>' + esc(k.nis) + '</b></div></div></div>' +
        '<div class="bc">' + bc + '</div>' + (opt.nonaktif ? '<div style="position:absolute;inset:0;background:rgba(255,255,255,.78);display:grid;place-items:center;font:700 6cqw var(--font-h);color:#DC2626;letter-spacing:.1em">TIDAK AKTIF</div>' : '') + '</div>';
    },
    muatFoto: function (root) {
      return Promise.all(U.$$('img[data-foto]', root).map(function (img) {
        const id = img.getAttribute('data-foto'); img.removeAttribute('data-foto');
        return A.foto(id).then(function (src) { if (!src) return; return new Promise(function (res) { img.onload = img.onerror = res; img.src = src; img.hidden = false; }); });
      }));
    },
    cetak: async function (cards, sekolah, tahun) {
      const sh = document.getElementById('print-sheet'); sh.innerHTML = cards.map(function (k) { return Kartu.html(k, sekolah, tahun); }).join('');
      await Kartu.muatFoto(sh); setTimeout(function () { window.print(); }, 200);
    }
  };
  window.Kartu = Kartu;

  // ======================================================== ADMIN: cetak kartu
  window.Pages.kartu = {
    title: 'Cetak Kartu Pelajar',
    render: async function (root) {
      let rows = [], kelasList = [], sel = {}, kelas = '', meta = {};
      root.innerHTML = '<div class="page-h"><div><div class="crumb">Kartu Pelajar › <b style="color:var(--mag-d)">Cetak Kartu Pelajar</b></div><h1>Cetak Kartu Pelajar Digital</h1></div><span class="pill pink" id="kc">' + icon('printer', 14) + ' 0 kartu dipilih</span></div>' +
        '<div class="grid g-side"><div class="card"><div class="row" style="align-items:flex-end"><div class="field grow"><label for="kk">Pilih kelas</label><select class="sel" id="kk"></select></div><button class="btn ghost" id="ka">Pilih semua</button></div>' +
        '<div class="row between" style="margin:14px 0 4px;color:var(--mut);font-size:12px;font-weight:600"><span>SISWA</span><span>STATUS</span></div><div id="kl">' + U.skeleton(5) + '</div>' +
        '<button class="btn primary block lg" id="kg" style="margin-top:14px">' + icon('printer', 18) + ' Cetak / Simpan PDF</button><p class="hint" style="margin-top:8px">Di dialog cetak pilih tujuan <b>Simpan sebagai PDF</b> bila ingin berkas PDF. Kartu berstatus <b>Hilang</b> otomatis diterbitkan ulang dengan kode baru.</p></div>' +
        '<div class="card"><div class="card-h"><div><h2>Pratinjau Kartu (CR80)</h2><p>Proporsi standar 85,6 × 54 mm siap cetak</p></div><span class="pill" id="kp">Kelas -</span></div><div class="cards-grid" id="kv"></div><p class="hint" id="kvn" style="margin-top:12px"></p></div></div>';
      const muat = async function () {
        const r = await A.call('kartu.list', kelas ? { kelas: kelas } : {});
        if (!r.success) { $('#kl', root).innerHTML = U.errorBox(r.message, 'kr'); $('#kr', root).addEventListener('click', muat); return; }
        rows = r.data.rows; meta = r.data; kelasList = r.data.kelas;
        if (!$('#kk', root).options.length) { $('#kk', root).innerHTML = '<option value="">Semua kelas</option>' + kelasList.map(function (k) { return '<option value="' + esc(k) + '">Kelas ' + esc(k) + '</option>'; }).join(''); $('#kk', root).value = kelas; }
        daftar();
      };
      const daftar = function () {
        $('#kl', root).innerHTML = rows.length ? rows.map(function (k) {
          return '<label class="pick"><input type="checkbox" class="chk" data-n="' + esc(k.nis) + '"' + (sel[k.nis] ? ' checked' : '') + '><div class="grow"><div class="b">' + esc(k.nama) + '</div><div class="sm mut">NIS: ' + esc(k.nis) + (rows.length && !kelas ? ' • ' + esc(k.kelas) : '') + '</div></div>' +
            (k.status === 'Hilang' ? '<button class="btn sm ghost" data-pulih="' + esc(k.nis) + '" title="Kartu ditemukan">Pulihkan</button>' : '') + '<span class="pill ' + TONE[k.status] + '">' + esc(k.status) + '</span></label>';
        }).join('') : U.empty('Belum ada siswa', 'Tambahkan siswa di menu Data Master terlebih dahulu.');
        U.$$('.chk', root).forEach(function (c) { c.addEventListener('change', function () { if (c.checked) sel[c.dataset.n] = 1; else delete sel[c.dataset.n]; pratinjau(); }); });
        U.$$('[data-pulih]', root).forEach(function (b) { b.addEventListener('click', async function (e) { e.preventDefault(); const r = await A.call('kartu.pulihkan', { nis: b.dataset.pulih }); U.toast(r.message, r.success ? 'success' : 'error'); if (r.success) muat(); }); });
        pratinjau();
      };
      const pratinjau = function () {
        const dipilih = rows.filter(function (k) { return sel[k.nis]; }); $('#kc', root).innerHTML = icon('printer', 14) + ' ' + dipilih.length + ' kartu dipilih'; $('#kp', root).textContent = kelas ? 'Kelas ' + kelas : 'Semua kelas';
        const tampil = dipilih.slice(0, 4); $('#kv', root).innerHTML = tampil.length ? tampil.map(function (k) { return Kartu.html(k, meta.sekolah, meta.tahun, { nonaktif: k.status === 'Hilang' }); }).join('') : '<div style="grid-column:1/-1">' + U.empty('Belum ada kartu dipilih', 'Centang siswa di sebelah kiri untuk melihat pratinjau kartu.') + '</div>';
        $('#kvn', root).textContent = dipilih.length > 4 ? 'Menampilkan 4 dari ' + dipilih.length + ' kartu terpilih. Semua akan ikut tercetak.' : ''; Kartu.muatFoto($('#kv', root));
      };
      $('#kk', root).addEventListener('change', function (e) { kelas = e.target.value; sel = {}; muat(); });
      $('#ka', root).addEventListener('click', function () { const semua = rows.every(function (k) { return sel[k.nis]; }); rows.forEach(function (k) { if (semua) delete sel[k.nis]; else sel[k.nis] = 1; }); daftar(); $('#ka', root).textContent = semua ? 'Pilih semua' : 'Batal pilih'; });
      $('#kg', root).addEventListener('click', async function (e) {
        const nis = Object.keys(sel); if (!nis.length) { U.toast('Pilih minimal satu siswa.', 'warn'); return; }
        const hilang = rows.filter(function (k) { return sel[k.nis] && k.status === 'Hilang'; }).length;
        if (hilang && !(await U.konfirmasi(hilang + ' kartu berstatus Hilang akan DITERBITKAN ULANG dengan kode baru. Kartu lama tidak akan bisa dipakai lagi. Lanjutkan?', { ok: 'Terbitkan pengganti' }))) return;
        const btn = e.currentTarget; U.busy(btn, true, 'Menyiapkan…'); let semua = [], sek = '', thn = '';
        for (let i = 0; i < nis.length; i += 150) { const r = await A.call('kartu.cetak', { nis: nis.slice(i, i + 150) }); if (!r.success) { U.busy(btn, false); U.toast(r.message, 'error'); return; } semua = semua.concat(r.data.kartu); sek = r.data.sekolah; thn = r.data.tahun; }
        U.busy(btn, false); U.toast(semua.length + ' kartu siap dicetak.', 'success'); await Kartu.cetak(semua, sek, thn); sel = {}; muat();
      });
      muat();
    }
  };

  // ======================================================== SISWA: kartu saya
  window.Pages['kartu-saya'] = {
    title: 'Kartu Saya',
    render: async function (root) {
      const tampil = async function () {
        const r = await A.call('kartu.saya', {}); if (!r.success) { root.innerHTML = U.errorBox(r.message, 'kr'); $('#kr', root).addEventListener('click', tampil); return; }
        const k = r.data.kartu, hilang = k.status === 'Hilang';
        root.innerHTML = '<div style="max-width:480px;margin:0 auto"><div class="center" style="margin:8px 0 20px"><h1>Kartu Saya</h1><p class="mut">Identitas pelajar digital resmi</p></div>' + Kartu.html(k, r.data.sekolah, r.data.tahun, { nonaktif: hilang }) +
          '<div class="center" style="margin:16px 0"><span class="pill ' + (hilang ? 'red' : 'green') + '"><span class="stat-dot" style="background:' + (hilang ? 'var(--alpa)' : 'var(--hadir)') + ';margin:0 4px 0 0"></span>' + (hilang ? 'Tidak aktif — menunggu kartu pengganti' : 'Aktif') + '</span></div>' +
          (hilang ? '<div class="banner blue">' + icon('info', 18) + 'Kartu ditandai hilang. Datang ke Tata Usaha untuk mengambil kartu pengganti.</div>' : '<button class="btn pink-o block lg" id="kh">' + icon('card', 18) + ' Ajukan Kartu Pengganti</button><p class="hint center" style="margin-top:8px">Kartu lama langsung tidak berlaku setelah Anda mengajukan.</p>') + '</div>';
        Kartu.muatFoto(root);
        const kh = $('#kh', root); if (kh) kh.addEventListener('click', async function () {
          if (!(await U.konfirmasi('Kartu Anda akan ditandai HILANG dan tidak bisa dipakai absen lagi sampai kartu pengganti diterbitkan. Lanjutkan?', { ok: 'Ya, ajukan', bahaya: true }))) return;
          const x = await A.call('kartu.hilang', {}); U.toast(x.message, x.success ? 'success' : 'error'); if (x.success) tampil();
        });
      };
      tampil();
    }
  };
})();
