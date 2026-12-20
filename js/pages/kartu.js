/* kartu.js — kartu pelajar depan & belakang, cetak (admin), pengaturan desain kartu (admin), Kartu Saya (siswa). */
(function () {
  const U = window.UI, A = window.API, esc = U.esc, icon = U.icon, $ = U.$;
  const TONE = { 'Belum dicetak': '', 'Sudah dicetak': 'green', 'Hilang': 'red', 'Diganti': 'blue' };
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const CONTOH = { nis: '202608011', nisn: '0012345678', nama: 'I WAYAN BUDIARTA', kelas: 'VII A', jk: 'L', foto: '', kode: '202608011-AB12', status: 'Sudah dicetak' };

  function tglPanjang(t) { const m = String(t || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? Number(m[3]) + ' ' + BLN[Number(m[2]) - 1] + ' ' + m[1] : ''; }
  function gambar(id) { return id ? '<img alt="" hidden data-foto="' + esc(id) + '">' : ''; }
  function nomorKartu(k, d) { const nisn = d.nomorKartu === 'NISN' && k.nisn; return { label: nisn ? 'NISN' : 'NIS', nilai: nisn ? k.nisn : k.nis }; }
  function cssVar(d) { return 'style="--band:' + esc(d.warnaBand) + ';--aksen:' + esc(d.warnaAksen) + '"'; }
  function num(v, def) { const n = Number(v); return isFinite(n) && v !== '' && v !== null ? n : def; }
  function watermark(d) {
    const id = d.watermark === 'logoKiri' ? d.aset.logoKiri : d.watermark === 'logoKanan' ? d.aset.logoKanan : d.watermark === 'khusus' ? d.aset.watermark : '';
    return id ? '<div class="wm" style="--wu:' + num(d.wmUkuran, 44) + 'cqw;--wo:' + (num(d.wmOpasitas, 10) / 100) + '">' + gambar(id) + '</div>' : '';
  }
  function sgImg(id, c, kelas) { c = c || {}; return id ? '<img class="' + kelas + '" alt="" hidden data-foto="' + esc(id) + '" style="--u:' + (num(c.ukuran, 100) / 100) + ';--x:' + num(c.x, 0) + 'cqw;--y:' + num(c.y, 0) + 'cqw">' : ''; }
  const ORANG = U.icon('user', 48);
  const TIDAK_AKTIF = '<div style="position:absolute;inset:0;z-index:5;background:rgba(255,255,255,.8);display:grid;place-items:center;font:700 6cqw var(--font-h);color:#DC2626;letter-spacing:.1em">TIDAK AKTIF</div>';

  const Kartu = {
    contoh: CONTOH,
    depan: function (k, d, opt) {
      opt = opt || {}; const n = nomorKartu(k, d); let bc = ''; try { bc = window.Barcode.svg(k.kode, { tinggi: 40, modul: 1.5, tanpaTeks: true, stretch: true, warna: '#111827' }); } catch (e) { bc = ''; }
      return '<div class="idcard id2" data-nis="' + esc(k.nis) + '" ' + cssVar(d) + '>' + watermark(d) +
        '<div class="hd"><div class="lg">' + (d.aset.logoKiri ? gambar(d.aset.logoKiri) : '<span class="lgp"></span>') + '</div><div class="ht"><span class="t1">' + esc(d.baris1) + '</span><span class="t1">' + esc(d.baris2) + '</span><span class="t2">' + esc(d.sekolah) + '</span><i>' + esc(d.alamat) + '</i></div><div class="lg">' + (d.aset.logoKanan ? gambar(d.aset.logoKanan) : '<span class="lgp"></span>') + '</div></div>' +
        '<div class="band">' + esc(d.judul) + '</div>' +
        '<div class="bd"><div class="ph2">' + ORANG + (k.foto ? gambar(k.foto) : '') + '</div><div class="fl"><div><small>' + esc(n.label) + '</small><b class="nomor">' + esc(n.nilai) + '</b></div><div><small>Nama Lengkap</small><b class="nm2">' + esc(String(k.nama).toUpperCase()) + '</b></div><div><small>Kelas</small><b>' + esc(k.kelas) + '</b></div><div class="bcbox">' + bc + '<span>' + esc(n.nilai) + '</span></div></div></div>' +
        '<div class="ft">' + esc(d.footer) + '</div>' + (opt.nonaktif ? TIDAK_AKTIF : '') + '</div>';
    },
    belakang: function (k, d, opt) {
      opt = opt || {}; const b = d.belakang; let qr = ''; if (b.tampilQR) { try { qr = '<div class="qrw">' + window.Barcode.qr(k.kode) + '<small>SCAN QR CODE</small></div>'; } catch (e) { qr = ''; } }
      const tgl = [b.tempat, tglPanjang(b.tanggal)].filter(Boolean).join(', ');
      return '<div class="idcard id2 back" data-nis="' + esc(k.nis) + '" ' + cssVar(d) + '>' + watermark(d) + '<div class="bt">' + esc(b.judul) + '</div>' +
        '<ol class="pl">' + b.petunjuk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
        '<div class="bb">' + qr + '<div class="ttd">' + (tgl ? '<div>' + esc(tgl) + '</div>' : '') + (b.jabatan ? '<div>' + esc(b.jabatan) + ',</div>' : '') + '<div class="sg" style="height:' + num(b.tinggiTtd, 10.5) + 'cqw;--b:' + num(b.tinggiTtd, 10.5) + 'cqw">' + sgImg(d.aset.stempel, b.stempel, 'stp') + sgImg(d.aset.tandaTangan, b.ttd, 'sgi') + '</div>' + (b.nama ? '<b>' + esc(b.nama) + '</b>' : '') + (b.nip ? '<div class="nip">NIP. ' + esc(b.nip) + '</div>' : '') + '</div></div>' + (opt.nonaktif ? TIDAK_AKTIF : '') + '</div>';
    },
    muatFoto: function (root) {
      return Promise.all(U.$$('img[data-foto]', root).map(function (img) {
        const id = img.getAttribute('data-foto'); img.removeAttribute('data-foto');
        return A.foto(id).then(function (src) { if (!src) return; return new Promise(function (res) { img.onload = img.onerror = res; img.src = src; img.hidden = false; }); });
      }));
    },
    /** mode: 'dua' (depan+belakang berdampingan per siswa) | 'depan' | 'belakang' */
    cetak: async function (cards, d, mode) {
      const sh = document.getElementById('print-sheet');
      sh.innerHTML = cards.map(function (k) { return (mode !== 'belakang' ? Kartu.depan(k, d) : '') + (mode !== 'depan' ? Kartu.belakang(k, d) : ''); }).join('');
      await Kartu.muatFoto(sh); setTimeout(function () { window.print(); }, 250);
    }
  };
  window.Kartu = Kartu;

  /** Mengecilkan gambar dan mempertahankan transparansi (PNG) — untuk logo & tanda tangan. */
  function kecilPng(file, maxW, maxH) {
    return new Promise(function (res, rej) {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        URL.revokeObjectURL(url); let skala = Math.min(1, maxW / img.width, maxH / img.height), out = '';
        for (let i = 0; i < 4; i++) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * skala)); c.height = Math.max(1, Math.round(img.height * skala)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL('image/png'); if (out.length < 290000) return res(out); skala *= 0.7; }
        rej(new Error('Gambar terlalu besar. Gunakan gambar yang lebih sederhana/kecil.'));
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Berkas bukan gambar yang valid.')); }; img.src = url;
    });
  }

  // ======================================================== ADMIN: halaman kartu (Cetak | Desain)
  window.Pages.kartu = {
    title: 'Kartu Pelajar',
    render: function (root, ctx) {
      let tab = ctx.sub === 'desain' ? 'desain' : 'cetak';
      root.innerHTML = '<div class="page-h"><div><div class="crumb">Kartu Pelajar › <b style="color:var(--mag-d)" id="kcr"></b></div><h1>Kartu Pelajar</h1></div><div class="tabs" id="kt" role="tablist"></div></div><div id="kb"></div>';
      const tabs = function () { $('#kt', root).innerHTML = [['cetak', 'Cetak Kartu'], ['desain', 'Desain & Pengaturan']].map(function (t) { return '<button role="tab" data-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join(''); $('#kcr', root).textContent = tab === 'cetak' ? 'Cetak Kartu Pelajar' : 'Desain & Pengaturan Kartu'; U.$$('#kt button', root).forEach(function (b) { b.addEventListener('click', function () { tab = b.dataset.t; history.replaceState(null, '', '#/kartu' + (tab === 'desain' ? '/desain' : '')); tabs(); tampil(); }); }); };
      const tampil = function () { const b = $('#kb', root); b.innerHTML = U.skeleton(4); (tab === 'cetak' ? cetak : desain)(b); };
      tabs(); tampil();
    }
  };

  // -------------------------------------------------------- tab: cetak
  async function cetak(root) {
    let rows = [], sel = {}, kelas = '', meta = {}, mode = 'dua', kelasMuat = false;
    root.innerHTML = '<div class="grid g-side"><div class="card"><div class="row" style="align-items:flex-end"><div class="field grow"><label for="kk">Pilih kelas</label><select class="sel" id="kk"><option value="">Semua kelas</option></select></div><button class="btn ghost" id="ka">Pilih semua</button></div>' +
      '<div class="row between" style="margin:14px 0 4px;color:var(--mut);font-size:12px;font-weight:600"><span>SISWA <span class="pill pink" id="kc" style="margin-left:6px">0 dipilih</span></span><span>STATUS</span></div><div id="kl" style="max-height:52vh;overflow:auto">' + U.skeleton(5) + '</div>' +
      '<div class="field" style="margin-top:14px"><label>Sisi yang dicetak</label><div class="seg plain" id="km" role="group" aria-label="Sisi kartu"><button type="button" data-m="dua" class="on">Depan + Belakang</button><button type="button" data-m="depan">Depan</button><button type="button" data-m="belakang">Belakang</button></div></div>' +
      '<button class="btn primary block lg" id="kg" style="margin-top:14px">' + icon('printer', 18) + ' Cetak / Simpan PDF</button><p class="hint" style="margin-top:8px">Di dialog cetak pilih <b>Simpan sebagai PDF</b> bila ingin berkas PDF (kertas A4, 2 kolom, ukuran kartu CR80 85,6 × 54 mm). Kartu berstatus <b>Hilang</b> otomatis diterbitkan ulang dengan kode baru. Tampilan kartu diatur di tab <a href="#/kartu/desain">Desain &amp; Pengaturan</a>.</p></div>' +
      '<div class="card"><div class="card-h"><div><h2>Pratinjau Kartu (CR80)</h2><p id="kps">Proporsi standar 85,6 × 54 mm siap cetak</p></div><span class="pill" id="kp">Semua kelas</span></div><div class="cards-grid" id="kv"></div><p class="hint" id="kvn" style="margin-top:12px"></p></div></div>';
    const muat = async function () {
      const r = await A.call('kartu.list', kelas ? { kelas: kelas } : {});
      if (!r.success) { $('#kl', root).innerHTML = U.errorBox(r.message, 'kr'); $('#kr', root).addEventListener('click', muat); return; }
      rows = r.data.rows; meta = r.data;
      if (!kelasMuat) { kelasMuat = true; $('#kk', root).innerHTML = '<option value="">Semua kelas</option>' + r.data.kelas.map(function (k) { return '<option value="' + esc(k) + '">Kelas ' + esc(k) + '</option>'; }).join(''); }
      daftar();
    };
    const daftar = function () {
      $('#kl', root).innerHTML = rows.length ? rows.map(function (k) {
        return '<label class="pick"><input type="checkbox" class="chk" data-n="' + esc(k.nis) + '"' + (sel[k.nis] ? ' checked' : '') + '><div class="grow"><div class="b">' + esc(k.nama) + '</div><div class="sm mut">NIS: ' + esc(k.nis) + (k.nisn ? ' • NISN: ' + esc(k.nisn) : '') + (!kelas ? ' • ' + esc(k.kelas) : '') + '</div></div>' +
          (k.status === 'Hilang' ? '<button class="btn sm ghost" data-pulih="' + esc(k.nis) + '" title="Kartu ditemukan">Pulihkan</button>' : '') + '<span class="pill ' + TONE[k.status] + '">' + esc(k.status) + '</span></label>';
      }).join('') : U.empty('Belum ada siswa', 'Tambahkan siswa di menu Data Master terlebih dahulu.');
      U.$$('.chk', root).forEach(function (c) { c.addEventListener('change', function () { if (c.checked) sel[c.dataset.n] = 1; else delete sel[c.dataset.n]; pratinjau(); }); });
      U.$$('[data-pulih]', root).forEach(function (b) { b.addEventListener('click', async function (e) { e.preventDefault(); const r = await A.call('kartu.pulihkan', { nis: b.dataset.pulih }); U.toast(r.message, r.success ? 'success' : 'error'); if (r.success) muat(); }); });
      pratinjau();
    };
    const pratinjau = function () {
      const dipilih = rows.filter(function (k) { return sel[k.nis]; }), d = meta.desain; $('#kc', root).textContent = dipilih.length + ' dipilih'; $('#kp', root).textContent = kelas ? 'Kelas ' + kelas : 'Semua kelas';
      if (!d) return; const k = dipilih[0] || CONTOH, cth = !dipilih[0];
      $('#kps', root).textContent = cth ? 'Contoh tampilan — pilih siswa untuk melihat kartu aslinya' : 'Kartu pertama dari ' + dipilih.length + ' siswa terpilih';
      $('#kv', root).innerHTML = (mode !== 'belakang' ? Kartu.depan(k, d, { nonaktif: !cth && k.status === 'Hilang' }) : '') + (mode !== 'depan' ? Kartu.belakang(k, d, { nonaktif: !cth && k.status === 'Hilang' }) : '');
      $('#kvn', root).textContent = dipilih.length > 1 ? 'Semua ' + dipilih.length + ' kartu terpilih akan ikut tercetak.' : ''; Kartu.muatFoto($('#kv', root));
    };
    $('#kk', root).addEventListener('change', function (e) { kelas = e.target.value; sel = {}; muat(); });
    $('#ka', root).addEventListener('click', function () { const semua = rows.length && rows.every(function (k) { return sel[k.nis]; }); rows.forEach(function (k) { if (semua) delete sel[k.nis]; else sel[k.nis] = 1; }); daftar(); $('#ka', root).textContent = semua ? 'Pilih semua' : 'Batal pilih'; });
    U.$$('#km button', root).forEach(function (b) { b.addEventListener('click', function () { mode = b.dataset.m; U.$$('#km button', root).forEach(function (x) { x.classList.toggle('on', x === b); }); pratinjau(); }); });
    $('#kg', root).addEventListener('click', async function (e) {
      const nis = Object.keys(sel); if (!nis.length) { U.toast('Pilih minimal satu siswa.', 'warn'); return; }
      const hilang = rows.filter(function (k) { return sel[k.nis] && k.status === 'Hilang'; }).length;
      if (hilang && !(await U.konfirmasi(hilang + ' kartu berstatus Hilang akan DITERBITKAN ULANG dengan kode baru. Kartu lama tidak akan bisa dipakai lagi. Lanjutkan?', { ok: 'Terbitkan pengganti' }))) return;
      const btn = e.currentTarget; U.busy(btn, true, 'Menyiapkan…'); let semua = [], d = null;
      for (let i = 0; i < nis.length; i += 150) { const r = await A.call('kartu.cetak', { nis: nis.slice(i, i + 150) }); if (!r.success) { U.busy(btn, false); U.toast(r.message, 'error'); return; } semua = semua.concat(r.data.kartu); d = r.data.desain; }
      U.busy(btn, false); U.toast(semua.length + ' kartu siap dicetak.', 'success'); await Kartu.cetak(semua, d, mode); sel = {}; muat();
    });
    muat();
  }

  // -------------------------------------------------------- tab: desain & pengaturan
  async function desain(root) {
    const r = await A.call('kartu.desain', {}); if (!r.success) { root.innerHTML = U.errorBox(r.message); return; }
    let D = r.data.desain; const B = r.data.bawaan, zona = r.data.zona;
    const f = function (id, label, val, o) { o = o || {}; return '<div class="field"' + (o.full ? ' style="grid-column:1/-1"' : '') + '><label for="dz-' + id + '">' + label + '</label>' + (o.ta ? '<textarea class="ta" id="dz-' + id + '" rows="' + (o.rows || 3) + '"' + (o.max ? ' maxlength="' + o.max + '"' : '') + '>' + esc(val) + '</textarea>' : o.sel ? '<select class="sel" id="dz-' + id + '">' + o.sel.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === val ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>' : '<input class="inp" id="dz-' + id + '" type="' + (o.type || 'text') + '" value="' + esc(val) + '"' + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '>') + (o.hint ? '<span class="hint">' + o.hint + '</span>' : '') + '</div>'; };
    const SLOT = [['logoKiri', 'Logo kiri', 'Mis. lambang pemerintah daerah. Disarankan PNG transparan.', 240, 240], ['logoKanan', 'Logo kanan', 'Mis. logo sekolah / Tut Wuri Handayani. Dipakai juga sebagai watermark bila dipilih.', 240, 240],
      ['tandaTangan', 'Tanda tangan', 'Tanda tangan kepala sekolah (PNG transparan paling rapi). Boleh sudah digabung dengan cap.', 420, 240], ['stempel', 'Cap / stempel sekolah', 'Opsional. Dipisah dari tanda tangan agar ukuran &amp; posisinya bisa diatur sendiri.', 300, 300], ['watermark', 'Gambar watermark khusus', 'Opsional. Dipakai bila “Sumber watermark” = Gambar khusus.', 400, 400]];
    // slider: [id, label, path pada desain, min, max, step, satuan]
    const RNG = [['wmO', 'Transparansi (kepekatan) watermark', 'wmOpasitas', 0, 40, 1, '%'], ['wmU', 'Ukuran watermark', 'wmUkuran', 15, 90, 1, '%'],
      ['ttdH', 'Tinggi area tanda tangan', 'belakang.tinggiTtd', 5, 24, 0.5, ''], ['ttdU', 'Ukuran tanda tangan', 'belakang.ttd.ukuran', 30, 300, 5, '%'], ['ttdX', 'Geser tanda tangan ← →', 'belakang.ttd.x', -30, 30, 1, ''], ['ttdY', 'Geser tanda tangan ↑ ↓', 'belakang.ttd.y', -20, 20, 1, ''],
      ['stpU', 'Ukuran cap', 'belakang.stempel.ukuran', 30, 300, 5, '%'], ['stpX', 'Geser cap ← →', 'belakang.stempel.x', -30, 30, 1, ''], ['stpY', 'Geser cap ↑ ↓', 'belakang.stempel.y', -20, 20, 1, '']];
    const ambil = function (o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); };
    const taruh = function (o, path, val) { const p = path.split('.'), l = p.pop(); p.reduce(function (a, k) { return a[k]; }, o)[l] = val; };
    const rng = function (id) { const x = RNG.filter(function (q) { return q[0] === id; })[0]; return '<div class="field"><label for="dz-' + x[0] + '">' + x[1] + ' <b class="mono" id="v-' + x[0] + '"></b></label><input type="range" class="rng" id="dz-' + x[0] + '" min="' + x[3] + '" max="' + x[4] + '" step="' + x[5] + '" value="' + ambil(D, x[2]) + '"></div>'; };
    root.innerHTML = '<div class="g-desain"><div class="col" style="gap:20px">' +
      '<div class="card"><div class="card-h"><div><h2>Identitas pada kartu</h2><p>Teks pada bagian kepala dan kaki kartu depan.</p></div></div><div class="grid g2" style="gap:14px">' + f('baris1', 'Baris 1 (instansi)', D.baris1, { max: 90 }) + f('baris2', 'Baris 2 (dinas)', D.baris2, { max: 90 }) + f('sekolah', 'Nama sekolah', D.sekolah, { max: 70, full: true }) + f('alamat', 'Alamat sekolah', D.alamat, { ta: true, rows: 2, max: 160, full: true }) + f('judul', 'Judul kartu', D.judul, { max: 40 }) + f('footer', 'Teks kaki kartu', D.footer, { max: 80 }) + '</div></div>' +
      '<div class="card"><div class="card-h"><div><h2>Gambar</h2><p>Logo, cap, tanda tangan, dan watermark disimpan privat di Drive sekolah. Tombol <b>🗑</b> menghapus gambar.</p></div></div><div id="dz-slots">' + SLOT.map(function (s) { return '<div class="slot" data-slot="' + s[0] + '"><div class="th" id="dz-th-' + s[0] + '"></div><div class="grow"><div class="b">' + s[1] + '</div><div class="hint">' + s[2] + '</div></div><div class="row gap-s"><button class="btn sm" data-up="' + s[0] + '">' + icon('upload', 14) + ' Unggah</button><button class="btn sm ghost" data-del="' + s[0] + '" aria-label="Hapus ' + s[1] + '">' + icon('trash', 14) + '</button><input type="file" accept="image/*" class="hide" data-file="' + s[0] + '"></div></div>'; }).join('') + '</div></div>' +
      '<div class="card"><div class="card-h"><div><h2>Warna &amp; nomor</h2></div></div><div class="grid g2" style="gap:14px">' + f('warnaBand', 'Warna pita judul', D.warnaBand, { type: 'color' }) + f('warnaAksen', 'Warna aksen (nomor induk)', D.warnaAksen, { type: 'color' }) + f('nomorKartu', 'Nomor yang dicetak', D.nomorKartu, { sel: [['NISN', 'NISN (bila terisi, jika tidak NIS)'], ['NIS', 'NIS']], hint: 'Barcode &amp; QR tetap memakai kode kartu unik untuk absensi.', full: true }) + '</div></div>' +
      '<div class="card"><div class="card-h"><div><h2>Watermark / gambar latar</h2><p>Gambar samar di belakang teks kartu. Bisa dikecilkan, dipudarkan, atau dihapus.</p></div><button class="btn sm danger" id="dz-wmhapus">' + icon('trash', 14) + ' Hapus watermark</button></div><div class="grid g2" style="gap:14px">' + f('watermark', 'Sumber watermark', D.watermark, { sel: [['none', 'Tanpa watermark'], ['logoKanan', 'Logo kanan'], ['logoKiri', 'Logo kiri'], ['khusus', 'Gambar khusus (unggah di atas)']], full: true }) + rng('wmO') + rng('wmU') + '</div></div>' +
      '<div class="card"><div class="card-h"><div><h2>Sisi belakang kartu</h2><p>Petunjuk absensi, QR, dan pejabat penandatangan. Zona waktu sekolah: ' + esc(zona) + '.</p></div></div><div class="grid g2" style="gap:14px">' + f('b-judul', 'Judul', D.belakang.judul, { max: 60, full: true }) + f('b-petunjuk', 'Petunjuk (satu baris = satu poin, maks. 8)', D.belakang.petunjuk.join('\n'), { ta: true, rows: 6, full: true }) + f('b-tempat', 'Tempat', D.belakang.tempat, { max: 40 }) + f('b-tanggal', 'Tanggal penerbitan', D.belakang.tanggal, { type: 'date' }) + f('b-jabatan', 'Jabatan pejabat', D.belakang.jabatan, { max: 50 }) + f('b-nama', 'Nama pejabat', D.belakang.nama, { max: 70 }) + f('b-nip', 'NIP', D.belakang.nip, { max: 30, full: true }) + '<label class="row" style="grid-column:1/-1"><span class="sw"><input type="checkbox" id="dz-b-qr"' + (D.belakang.tampilQR ? ' checked' : '') + '><i></i></span><span>Tampilkan QR Code pribadi siswa di sisi belakang</span></label></div></div>' +
      '<div class="card"><div class="card-h"><div><h2>Tanda tangan &amp; cap</h2><p>Atur ukuran dan posisi sampai tidak menimpa nama/NIP. Cap bisa digeser agar sedikit menimpa tanda tangan.</p></div><button class="btn sm" id="dz-ttdreset">Atur ulang</button></div><div class="grid g2" style="gap:14px">' + rng('ttdH') + '<div></div>' + rng('ttdU') + rng('stpU') + rng('ttdX') + rng('stpX') + rng('ttdY') + rng('stpY') + '</div></div>' +
      '<div class="row wrap"><button class="btn primary lg" id="dz-simpan">' + icon('check', 18) + ' Simpan desain kartu</button><button class="btn" id="dz-reset">Kembalikan teks ke bawaan</button><span class="hint" id="dz-st"></span></div></div>' +
      '<div class="card sticky"><div class="card-h"><div><h2>Pratinjau langsung</h2><p>Contoh data siswa. Perubahan langsung terlihat.</p></div></div><div class="col" id="dz-prev"></div></div></div>';
    const v = function (id) { return $('#dz-' + id, root).value; };
    const kumpul = function () {
      const d = { baris1: v('baris1'), baris2: v('baris2'), sekolah: v('sekolah'), alamat: v('alamat'), judul: v('judul'), footer: v('footer'), warnaBand: v('warnaBand'), warnaAksen: v('warnaAksen'), nomorKartu: v('nomorKartu'), watermark: v('watermark'),
        belakang: { judul: v('b-judul'), petunjuk: v('b-petunjuk').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 8), tempat: v('b-tempat'), tanggal: v('b-tanggal'), jabatan: v('b-jabatan'), nama: v('b-nama'), nip: v('b-nip'), tampilQR: $('#dz-b-qr', root).checked, ttd: {}, stempel: {} }, aset: D.aset };
      RNG.forEach(function (q) { taruh(d, q[2], Number(v(q[0]))); }); return d;
    };
    const labelRng = function () { RNG.forEach(function (q) { $('#v-' + q[0], root).textContent = v(q[0]) + q[6]; }); };
    const pratinjau = function () { const d = kumpul(); if (!d.belakang.petunjuk.length) d.belakang.petunjuk = ['(isi petunjuk)']; labelRng(); $('#dz-prev', root).innerHTML = Kartu.depan(CONTOH, d) + Kartu.belakang(CONTOH, d); Kartu.muatFoto($('#dz-prev', root)); };
    const slot = function () { SLOT.forEach(function (s) { const id = D.aset[s[0]]; $('#dz-th-' + s[0], root).innerHTML = id ? '<img alt="" hidden data-foto="' + esc(id) + '">' : '<span class="mut sm">kosong</span>'; $('[data-del="' + s[0] + '"]', root).classList.toggle('hide', !id); }); Kartu.muatFoto($('#dz-slots', root)); };
    const tulisForm = function (d) { ['baris1', 'baris2', 'sekolah', 'alamat', 'judul', 'footer'].forEach(function (k) { $('#dz-' + k, root).value = d[k]; }); $('#dz-b-judul', root).value = d.belakang.judul; $('#dz-b-petunjuk', root).value = d.belakang.petunjuk.join('\n'); $('#dz-b-tempat', root).value = d.belakang.tempat; $('#dz-b-tanggal', root).value = d.belakang.tanggal; $('#dz-b-jabatan', root).value = d.belakang.jabatan; $('#dz-b-nama', root).value = d.belakang.nama; $('#dz-b-nip', root).value = d.belakang.nip; };
    const simpan = async function (btn, pesan) {
      if (btn) U.busy(btn, true, 'Menyimpan…'); const x = await A.call('kartu.desainSimpan', { desain: kumpul() }); if (btn) U.busy(btn, false);
      if (!x.success) { U.toast(x.message, 'error'); return false; } D = x.data.desain; U.toast(pesan || x.message, 'success', 4500); $('#dz-st', root).textContent = 'Tersimpan ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); pratinjau(); return true;
    };
    U.$$('input,textarea,select', root).forEach(function (e) { if (e.type !== 'file') { e.addEventListener('input', U.debounce(pratinjau, 80)); e.addEventListener('change', pratinjau); } });
    U.$$('[data-up]', root).forEach(function (b) { b.addEventListener('click', function () { $('[data-file="' + b.dataset.up + '"]', root).click(); }); });
    U.$$('[data-file]', root).forEach(function (inp) { inp.addEventListener('change', async function () {
      const file = inp.files[0]; inp.value = ''; if (!file) return; const s = SLOT.filter(function (x) { return x[0] === inp.dataset.file; })[0];
      try { const data = await kecilPng(file, s[3], s[4]); const x = await A.call('kartu.asetUnggah', { slot: s[0], data: data }); if (!x.success) { U.toast(x.message, 'error'); return; } D.aset[s[0]] = x.data.id; if (s[0] === 'watermark') $('#dz-watermark', root).value = 'khusus'; U.toast('Gambar tersimpan.', 'success'); slot(); pratinjau(); } catch (er) { U.toast(er.message, 'error'); }
    }); });
    U.$$('[data-del]', root).forEach(function (b) { b.addEventListener('click', async function () { if (!(await U.konfirmasi('Hapus gambar ini dari desain kartu?', { bahaya: true, ok: 'Hapus' }))) return; const x = await A.call('kartu.asetHapus', { slot: b.dataset.del }); U.toast(x.message, x.success ? 'success' : 'error'); if (x.success) { D.aset[b.dataset.del] = ''; if (b.dataset.del === 'watermark' && v('watermark') === 'khusus') $('#dz-watermark', root).value = 'none'; slot(); pratinjau(); } }); });
    $('#dz-wmhapus', root).addEventListener('click', async function (e) {
      if (!(await U.konfirmasi('Hapus watermark dari semua kartu? Gambar watermark khusus (jika ada) ikut dihapus. Logo kiri/kanan tidak terhapus.', { bahaya: true, ok: 'Hapus watermark' }))) return;
      $('#dz-watermark', root).value = 'none';
      if (D.aset.watermark) { const x = await A.call('kartu.asetHapus', { slot: 'watermark' }); if (x.success) D.aset.watermark = ''; }
      slot(); pratinjau(); await simpan(e.currentTarget, 'Watermark dihapus dan desain disimpan.');
    });
    $('#dz-ttdreset', root).addEventListener('click', function () { ['ttdH', 'ttdU', 'ttdX', 'ttdY', 'stpU', 'stpX', 'stpY'].forEach(function (id) { const q = RNG.filter(function (z) { return z[0] === id; })[0]; $('#dz-' + id, root).value = ambil(B, q[2]); }); pratinjau(); });
    $('#dz-reset', root).addEventListener('click', async function () { if (!(await U.konfirmasi('Kembalikan semua teks ke bawaan? Gambar tidak berubah. Klik Simpan untuk menerapkan.', { ok: 'Kembalikan' }))) return; tulisForm(B); $('#dz-warnaBand', root).value = B.warnaBand; $('#dz-warnaAksen', root).value = B.warnaAksen; $('#dz-nomorKartu', root).value = B.nomorKartu; $('#dz-b-qr', root).checked = B.belakang.tampilQR; pratinjau(); });
    $('#dz-simpan', root).addEventListener('click', function (e) { simpan(e.currentTarget); });
    slot(); pratinjau();
  }

  // ======================================================== SISWA: kartu saya
  window.Pages['kartu-saya'] = {
    title: 'Kartu Saya',
    render: async function (root) {
      const tampil = async function () {
        const r = await A.call('kartu.saya', {}); if (!r.success) { root.innerHTML = U.errorBox(r.message, 'kr'); $('#kr', root).addEventListener('click', tampil); return; }
        const k = r.data.kartu, d = r.data.desain, hilang = k.status === 'Hilang'; let sisi = 'depan';
        root.innerHTML = '<div style="max-width:480px;margin:0 auto"><div class="center" style="margin:8px 0 16px"><h1>Kartu Saya</h1><p class="mut">Identitas pelajar digital resmi</p></div><div class="center" style="margin-bottom:12px"><div class="seg plain" id="ks" role="group" aria-label="Sisi kartu"><button type="button" data-s="depan" class="on">Depan</button><button type="button" data-s="belakang">Belakang</button></div></div><div id="kc2"></div>' +
          '<div class="center" style="margin:16px 0"><span class="pill ' + (hilang ? 'red' : 'green') + '"><span class="stat-dot" style="background:' + (hilang ? 'var(--alpa)' : 'var(--hadir)') + ';margin:0 4px 0 0"></span>' + (hilang ? 'Tidak aktif — menunggu kartu pengganti' : 'Aktif') + '</span></div>' +
          (hilang ? '<div class="banner blue">' + icon('info', 18) + 'Kartu ditandai hilang. Datang ke Tata Usaha untuk mengambil kartu pengganti.</div>' : '<button class="btn pink-o block lg" id="kh">' + icon('card', 18) + ' Ajukan Kartu Pengganti</button><p class="hint center" style="margin-top:8px">Kartu lama langsung tidak berlaku setelah Anda mengajukan.</p>') + '</div>';
        const gambarKartu = function () { $('#kc2', root).innerHTML = sisi === 'depan' ? Kartu.depan(k, d, { nonaktif: hilang }) : Kartu.belakang(k, d, { nonaktif: hilang }); Kartu.muatFoto($('#kc2', root)); };
        U.$$('#ks button', root).forEach(function (b) { b.addEventListener('click', function () { sisi = b.dataset.s; U.$$('#ks button', root).forEach(function (x) { x.classList.toggle('on', x === b); }); gambarKartu(); }); }); gambarKartu();
        const kh = $('#kh', root); if (kh) kh.addEventListener('click', async function () {
          if (!(await U.konfirmasi('Kartu Anda akan ditandai HILANG dan tidak bisa dipakai absen lagi sampai kartu pengganti diterbitkan. Lanjutkan?', { ok: 'Ya, ajukan', bahaya: true }))) return;
          const x = await A.call('kartu.hilang', {}); U.toast(x.message, x.success ? 'success' : 'error'); if (x.success) tampil();
        });
      };
      tampil();
    }
  };
})();
