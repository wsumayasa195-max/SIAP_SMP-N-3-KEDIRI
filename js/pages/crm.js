/* crm.js — Kontak (CRM): kualitas data, status WA, riwayat dihubungi, segmentasi, opt-out, impor/ekspor, gabung. */
(function () {
  const U = window.UI, A = window.API, esc = U.esc, icon = U.icon, $ = U.$;
  const ALIAS = { nama: ['nama', 'nama lengkap', 'name'], wa: ['wa', 'no wa', 'whatsapp', 'no hp', 'hp', 'telepon', 'nomor wa'], email: ['email', 'e mail'], segmen: ['segmen', 'kelompok', 'kategori'], tag: ['tag', 'label'] };

  window.Pages.crm = {
    title: 'Kontak (CRM)',
    render: async function (root) {
      const f = { cari: '', segmen: '', statusWA: '', halaman: 1, per: 25 }; let sel = {}, data = null, seq = 0;
      root.innerHTML = '<div class="page-h"><div><h1>Kontak (CRM)</h1><p>Pantau kualitas kontak orang tua &amp; guru: nomor WhatsApp, email, dan riwayat dihubungi.</p></div><div class="row gap-s wrap"><button class="btn" id="cs">' + icon('refresh', 16) + ' Sinkron</button><button class="btn" id="ci">' + icon('upload', 16) + ' Impor Excel/CSV</button><button class="btn" id="ce">' + icon('download', 16) + ' Ekspor</button></div></div><div id="ck" class="grid g4" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:20px">' + U.skeleton(1, 'h') + '</div>' +
        '<div class="card"><div class="row wrap"><div class="search grow" style="max-width:none;min-width:200px">' + icon('search', 18) + '<input id="cq" type="search" placeholder="Cari nama, email, atau nomor WA…" aria-label="Cari kontak" style="height:44px;background:#fff"></div><select class="sel" id="cg" style="width:auto;min-width:150px" aria-label="Segmen"><option value="">Semua segmen</option></select><select class="sel" id="cw" style="width:auto;min-width:170px" aria-label="Status WhatsApp"><option value="">Semua status WA</option><option value="Terdaftar">Terdaftar WA</option><option value="Tidak Terdaftar">Bukan WA</option><option value="belum">Belum dicek</option></select></div>' +
        '<div class="row wrap gap-s" style="margin-top:12px" id="cf"></div></div><div id="cb" class="hide"></div><div class="card flush" style="margin-top:16px"><div id="ct">' + U.skeleton(5) + '</div><div id="cp"></div></div>';

      const kpiMuat = async function () {
        const r = await A.call('crm.stats', {}); if (!r.success) { $('#ck', root).innerHTML = ''; return; } const s = r.data;
        const k = function (l, v, w, flt) { return '<button class="card hov kpi" style="text-align:left;border:0;cursor:pointer;padding:14px 16px" data-flt="' + (flt || '') + '"><span class="sm mut">' + l + '</span><span class="kpi-v" style="font-size:24px;line-height:30px;color:' + (w || 'inherit') + '">' + v + '</span></button>'; };
        $('#ck', root).innerHTML = k('Total kontak', s.total, '', 'reset') + k('WA valid', s.waValid) + k('Terdaftar WA', s.terdaftarWA, 'var(--hadir)', 'wa') + k('Email valid', s.emailValid) + k('Belum dicek WA', s.belumDicek, 'var(--izin)', 'belum') + k('Tak bisa dihubungi', s.tidakBisaDihubungi, 'var(--alpa)', 'masalah') + k('Duplikat', s.duplikat, 'var(--izin)', 'dup');
        U.$$('[data-flt]', root).forEach(function (b) { b.addEventListener('click', function () { const t = b.dataset.flt; delete f.bermasalah; delete f.duplikat; delete f.optOut; f.statusWA = ''; if (t === 'wa') f.statusWA = 'Terdaftar'; else if (t === 'belum') f.statusWA = 'belum'; else if (t === 'masalah') f.bermasalah = 1; else if (t === 'dup') f.duplikat = 1; $('#cw', root).value = f.statusWA; f.halaman = 1; chips(); muat(); }); });
        const seg = Object.keys(s.segmen); if ($('#cg', root).options.length <= 1) $('#cg', root).innerHTML = '<option value="">Semua segmen</option>' + seg.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('');
      };
      const chips = function () {
        const c = [['bermasalah', 'Bermasalah (tanpa WA/email valid)'], ['duplikat', 'Duplikat'], ['optOut', 'Opt-out']];
        $('#cf', root).innerHTML = '<span class="sm mut b">Filter cepat:</span>' + c.map(function (x) { const on = x[0] === 'optOut' ? f.optOut === 'YA' : f[x[0]]; return '<button class="pill ' + (on ? 'pink' : '') + '" style="border:0;cursor:pointer" data-c="' + x[0] + '">' + x[1] + '</button>'; }).join('');
        U.$$('[data-c]', root).forEach(function (b) { b.addEventListener('click', function () { const k = b.dataset.c; if (k === 'optOut') f.optOut = f.optOut === 'YA' ? '' : 'YA'; else f[k] = f[k] ? 0 : 1; f.halaman = 1; chips(); muat(); }); });
      };
      const bar = function () {
        const n = Object.keys(sel).length, b = $('#cb', root); b.classList.toggle('hide', !n); if (!n) return;
        b.innerHTML = '<div class="card row wrap" style="margin-top:16px;background:var(--navy);color:#fff"><b>' + n + ' kontak dipilih</b><div class="grow"></div><button class="btn sm" data-a="tag">' + icon('tag', 14) + ' Beri tag</button><button class="btn sm" data-a="optout">Opt-out</button><button class="btn sm" data-a="optin">Aktifkan lagi</button><button class="btn sm" data-a="wa">' + icon('phone', 14) + ' Cek WA</button><button class="btn sm primary" data-a="blast">' + icon('send', 14) + ' Blast WA</button>' + (n > 1 ? '<button class="btn sm" data-a="merge">Gabung</button>' : '') + '<button class="btn sm danger" data-a="del">Hapus manual</button><button class="icon-btn" data-a="x" style="color:#fff" aria-label="Batal pilih">' + icon('x', 18) + '</button></div>';
        U.$$('[data-a]', b).forEach(function (x) { x.addEventListener('click', function () { aksi(x.dataset.a); }); });
      };
      async function aksi(a) {
        const ids = Object.keys(sel), rows = data ? data.rows.filter(function (r) { return sel[r.id]; }) : [];
        if (a === 'x') { sel = {}; tabel(); bar(); return; }
        if (a === 'blast') { A.store.set('blastIds', ids); window.App.go('notifikasi/blast'); return; }
        if (a === 'wa') {
          const nomor = rows.map(function (r) { return r.noWA; }).filter(Boolean).slice(0, 50); if (!nomor.length) { U.toast('Tidak ada nomor pada pilihan ini.', 'warn'); return; }
          const r = await A.call('wa.validate', { nomor: nomor }); if (!r.success) { U.toast(r.message, 'error'); return; } U.toast(r.data.terdaftar + ' terdaftar WA, ' + r.data.tidak + ' bukan WA (dari ' + r.data.dicek + ' nomor).', 'success'); muat(); kpiMuat(); return;
        }
        if (a === 'tag') {
          const m = U.modal({ title: 'Beri tag', size: 'sm', body: '<div class="field"><label>Nama tag</label><input class="inp" id="tg" maxlength="30" placeholder="mis. kelas9-alumni"></div>', buttons: [{ label: 'Batal' }, { label: 'Terapkan', cls: 'primary', onClick: async function (api) { const r = await A.call('crm.bulk', { ids: ids, aksi: 'tag', nilai: $('#tg', m.el).value }); U.toast(r.message, r.success ? 'success' : 'error'); if (r.success) { api.close(); muat(); } } }] }); return;
        }
        if (a === 'merge') {
          const m = U.modal({ title: 'Gabungkan kontak duplikat', body: '<p class="mut" style="margin-bottom:10px">Pilih kontak yang dipertahankan. Tag, catatan, dan jumlah pesan dari lainnya digabung ke sini.</p>' + rows.map(function (r, i) { return '<label class="pick"><input type="radio" name="mu" value="' + esc(r.id) + '"' + (i === 0 ? ' checked' : '') + '><div class="grow"><b>' + esc(r.nama) + '</b><div class="sm mut">' + esc(r.noWA || '-') + ' • ' + esc(r.email || '-') + '</div></div></label>'; }).join(''), buttons: [{ label: 'Batal' }, { label: 'Gabungkan', cls: 'primary', onClick: async function (api) { const u = $('input[name=mu]:checked', m.el).value, r = await A.call('crm.merge', { utama: u, gabung: ids.filter(function (x) { return x !== u; }) }); U.toast(r.message, r.success ? 'success' : 'error'); if (r.success) { api.close(); sel = {}; muat(); kpiMuat(); } } }] }); return;
        }
        if (a === 'del' && !(await U.konfirmasi('Hapus kontak MANUAL yang dipilih? Kontak dari data siswa/guru tidak ikut terhapus.', { bahaya: true, ok: 'Hapus' }))) return;
        const r = await A.call('crm.bulk', { ids: ids, aksi: a === 'del' ? 'hapusManual' : a }); U.toast(r.message, r.success ? 'success' : 'error'); if (r.success) { sel = {}; muat(); kpiMuat(); }
      }
      const tabel = function () {
        if (!data) return; const rows = data.rows;
        $('#ct', root).innerHTML = rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th style="width:36px"><input type="checkbox" class="chk" id="call" aria-label="Pilih semua"></th><th>Nama</th><th>WhatsApp</th><th>Email</th><th>Segmen</th><th>Tag</th><th class="num">Pesan</th></tr></thead><tbody>' + rows.map(function (r) {
          const wa = r.noWA ? (r.statusWA === 'Terdaftar' ? U.pill('WA', 'green') : r.statusWA === 'Tidak Terdaftar' ? U.pill('Bukan WA', 'red') : U.pill('Belum dicek', 'amber')) : U.pill('Kosong', 'red');
          return '<tr data-id="' + esc(r.id) + '" style="cursor:pointer"><td><input type="checkbox" class="chk" data-s="' + esc(r.id) + '"' + (sel[r.id] ? ' checked' : '') + ' aria-label="Pilih ' + esc(r.nama) + '"></td><td><div class="nm">' + esc(r.nama || '(tanpa nama)') + (r.optOut ? ' ' + U.pill('opt-out', 'amber') : '') + (r.ganda ? ' ' + U.pill('duplikat', 'amber') : '') + '</div><div class="sm mut">' + (r.info && r.info.Nama ? 'Orang tua ' + esc(r.info.Nama) + ' • ' + esc(r.info.Kelas || '') : r.info && r.info.Mapel ? esc(r.info.Mapel) : '') + '</div></td><td class="nowrap">' + esc(r.noWA || '-') + ' ' + wa + '</td><td class="sm">' + (r.email ? esc(r.email) + (r.emailValid === 'TIDAK' ? ' ' + U.pill('tak valid', 'red') : '') : '<span class="mut">-</span>') + '</td><td>' + esc(r.segmen) + '</td><td class="sm">' + esc(r.tag) + '</td><td class="num">' + r.jumlahPesan + '</td></tr>';
        }).join('') + '</tbody></table></div>' : U.empty('Belum ada kontak', 'Klik Sinkron untuk menarik kontak dari data siswa & guru, atau Impor Excel/CSV.', '<button class="btn primary" id="cs2">' + icon('refresh', 16) + ' Sinkron sekarang</button>');
        const s2 = $('#cs2', root); if (s2) s2.addEventListener('click', sinkron);
        const all = $('#call', root); if (all) all.addEventListener('change', function () { rows.forEach(function (r) { if (all.checked) sel[r.id] = 1; else delete sel[r.id]; }); tabel(); bar(); });
        U.$$('[data-s]', root).forEach(function (c) { c.addEventListener('click', function (e) { e.stopPropagation(); }); c.addEventListener('change', function () { if (c.checked) sel[c.dataset.s] = 1; else delete sel[c.dataset.s]; bar(); }); });
        U.$$('tr[data-id]', root).forEach(function (t) { t.addEventListener('click', function () { detail(t.dataset.id); }); });
        $('#cp', root).innerHTML = data.total ? '<div class="row between wrap" style="padding:0 16px;border-top:1px solid var(--line)"><span class="mut sm">' + data.total + ' kontak</span>' + U.pager(data.total, data.halaman, data.per) + '</div>' : ''; U.bindPager($('#cp', root), function (p) { f.halaman = p; muat(); });
      };
      const muat = async function () {
        const my = ++seq; $('#ct', root).innerHTML = U.skeleton(5); const r = await A.call('crm.list', f); if (my !== seq) return;
        if (!r.success) { $('#ct', root).innerHTML = U.errorBox(r.message); return; } data = r.data; tabel(); bar();
      };
      async function sinkron() { const b = $('#cs', root); U.busy(b, true, 'Sinkron…'); const r = await A.call('crm.sync', {}); U.busy(b, false); U.toast(r.message, r.success ? 'success' : 'error'); muat(); kpiMuat(); }
      async function detail(id) {
        const m = U.modal({ title: 'Detail kontak', size: 'lg', body: U.skeleton(4) }); const r = await A.call('crm.detail', { id: id }); if (!r.success) { m.body.innerHTML = U.errorBox(r.message); return; }
        const k = r.data.kontak, sumber = k.sumber !== 'manual';
        m.body.innerHTML = '<div class="grid g2" style="gap:20px"><div class="col"><div class="field"><label>Nama</label><input class="inp" id="dn" value="' + esc(k.nama) + '"></div><div class="field"><label>WhatsApp</label><input class="inp" id="dw" value="' + esc(k.noWA) + '" inputmode="tel"></div><div class="field"><label>Email</label><input class="inp" id="de" value="' + esc(k.email) + '" type="email"></div>' + (sumber ? '<span class="hint">Perubahan nama/WA/email ikut diperbarui di data ' + (k.sumber === 'ortu' ? 'siswa' : 'guru') + ' (satu sumber kebenaran).</span>' : '') +
          '<div class="field"><label>Tag (pisahkan koma)</label><input class="inp" id="dt" value="' + esc(k.tag) + '"></div><div class="field"><label>Catatan</label><textarea class="ta" id="dc" maxlength="500">' + esc(k.catatan) + '</textarea></div><label class="row"><span class="sw"><input type="checkbox" id="do"' + (k.optOut ? ' checked' : '') + '><i></i></span><span>Opt-out (jangan kirim blast)</span></label></div>' +
          '<div><h3 style="margin-bottom:8px">Riwayat interaksi</h3><div class="row gap-s" style="margin-bottom:12px"><select class="sel" id="ik" style="width:auto"><option>Telepon</option><option>WA Manual</option><option>Kunjungan</option><option>Catatan</option></select><input class="inp" id="ir" placeholder="Ringkasan…" maxlength="300"><button class="btn sm primary" id="ia">Catat</button></div><div class="tl" style="max-height:340px;overflow:auto">' + (r.data.timeline.length ? r.data.timeline.map(function (t) { return '<div class="tl-i"><div class="sm mut">' + esc(String(t.waktu).slice(0, 16)) + ' • ' + esc(t.jenis) + (t.status ? ' • ' + esc(t.status) : '') + '</div><div class="sm">' + esc(t.ringkasan) + '</div></div>'; }).join('') : '<p class="mut sm">Belum ada riwayat.</p>') + '</div></div></div>';
        const foot = $('.modal-f', m.el) || (function () { const d = document.createElement('div'); d.className = 'modal-f'; $('.modal', m.el).appendChild(d); return d; })();
        foot.innerHTML = '<button class="btn" id="dx">Tutup</button><button class="btn primary" id="ds">Simpan</button>'; $('#dx', m.el).addEventListener('click', m.close);
        $('#ds', m.el).addEventListener('click', async function (e) { U.busy(e.currentTarget, true); const x = await A.call('crm.save', { id: id, nama: $('#dn', m.el).value, noWA: $('#dw', m.el).value, email: $('#de', m.el).value, tag: $('#dt', m.el).value, catatan: $('#dc', m.el).value, optOut: $('#do', m.el).checked }); U.busy(e.currentTarget, false); U.toast(x.message, x.success ? 'success' : 'error'); if (x.success) { m.close(); muat(); kpiMuat(); } });
        $('#ia', m.el).addEventListener('click', async function () { const x = await A.call('crm.interaksi', { id: id, kanal: $('#ik', m.el).value, ringkasan: $('#ir', m.el).value }); U.toast(x.message, x.success ? 'success' : 'error'); if (x.success) { m.close(); detail(id); } });
      }
      $('#cs', root).addEventListener('click', sinkron);
      $('#ce', root).addEventListener('click', async function (e) { U.busy(e.currentTarget, true); const r = await A.call('crm.export', f); U.busy(e.currentTarget, false); if (!r.success) { U.toast(r.message, 'error'); return; } U.unduhCsv('kontak-siap.csv', ['Nama', 'WhatsApp', 'Status WA', 'Email', 'Segmen', 'Tag', 'Opt-out', 'Jumlah pesan', 'Terakhir dihubungi'], r.data.rows.map(function (k) { return [k.nama, k.noWA, k.statusWA, k.email, k.segmen, k.tag, k.optOut ? 'YA' : 'TIDAK', k.jumlahPesan, k.terakhir]; })); U.toast(r.message, 'success'); });
      $('#ci', root).addEventListener('click', function () {
        const fi = U.formatImpor(), H = ['Nama', 'WA', 'Email', 'Segmen', 'Tag'];
        const m = U.modal({ title: 'Impor kontak dari Excel / CSV', body: fi.html + '<p class="mut" id="inote" style="margin-bottom:10px"></p><button class="btn sm" id="tpl"></button><div class="drop" id="dz" style="margin-top:12px">' + icon('upload', 28) + '<div class="b" style="margin-top:6px" id="dzt"></div><input type="file" id="df" class="hide"></div><div id="dr" style="margin-top:12px"></div>' });
        let fmt = 'xlsx';
        fi.ikat(m.el, function (f) { fmt = f; $('#df', m.el).accept = f === 'xlsx' ? '.xlsx' : '.csv,text/csv'; $('#dzt', m.el).textContent = f === 'xlsx' ? 'Pilih berkas Excel (.xlsx)' : 'Pilih berkas .csv'; $('#tpl', m.el).innerHTML = icon('download', 14) + (f === 'xlsx' ? ' Unduh templat Excel' : ' Unduh templat CSV'); $('#inote', m.el).innerHTML = 'Judul kolom di baris pertama: <code>Nama</code>, <code>WA</code>, <code>Email</code>, <code>Segmen</code>, <code>Tag</code>.' + (f === 'xlsx' ? ' Hanya lembar pertama yang dibaca.' : ' Pemisah koma atau titik koma.'); });
        $('#tpl', m.el).addEventListener('click', function () { if (fmt === 'xlsx') U.unduhXlsx('templat-kontak.xlsx', [{ name: 'Kontak', rows: [H], widths: [28, 18, 30, 16, 20] }, { name: 'Petunjuk', rows: [['Kolom', 'Keterangan', 'Contoh'], ['Nama', 'Nama kontak.', 'Bu Ani'], ['WA', 'Nomor WhatsApp (0812…, 62812…, atau +62…).', '081234567890'], ['Email', 'Alamat email (opsional).', 'ani@email.com'], ['Segmen', 'Kelompok kontak.', 'Komite'], ['Tag', 'Label, pisahkan dengan koma.', 'komite,alumni']], teks: false, widths: [12, 54, 18] }]); else U.unduhCsv('templat-kontak.csv', H, [['Bu Ani', '081234567890', 'ani@email.com', 'Komite', 'komite']]); });
        const dz = $('#dz', m.el), df = $('#df', m.el); dz.addEventListener('click', function () { df.click(); });
        df.addEventListener('change', async function () {
          if (!df.files[0]) return; let rows; try { $('#dr', m.el).innerHTML = '<div class="okbox neutral"><span class="spin"></span> Membaca berkas…</div>'; rows = await U.bacaTabel(df.files[0], ALIAS); } catch (er) { $('#dr', m.el).innerHTML = '<div class="scan-fb no">' + esc(er.message) + '</div>'; return; }
          if (!rows.length) { $('#dr', m.el).innerHTML = '<div class="scan-fb no">Berkas kosong atau judul kolom tidak dikenali.</div>'; return; } $('#dr', m.el).innerHTML = '<div class="okbox neutral">' + rows.length + ' baris terbaca.</div><button class="btn primary" id="dok" style="margin-top:10px">Impor ' + rows.length + ' kontak</button>';
          $('#dok', m.el).addEventListener('click', async function (e) { U.busy(e.currentTarget, true, 'Mengimpor…'); const r = await A.call('crm.import', { rows: rows }); U.busy(e.currentTarget, false); if (!r.success) { U.toast(r.message, 'error'); return; } $('#dr', m.el).innerHTML = '<div class="okbox">' + esc(r.message) + '</div>' + (r.data.jumlahGalat ? '<div class="scan-fb no" style="margin-top:8px">' + r.data.jumlahGalat + ' baris dilewati:<br>' + r.data.galat.slice(0, 8).map(function (g) { return 'Baris ' + g.baris + ': ' + esc(g.pesan); }).join('<br>') + '</div>' : ''); muat(); kpiMuat(); });
        });
      });
      $('#cq', root).addEventListener('input', U.debounce(function (e) { f.cari = e.target.value.trim(); f.halaman = 1; muat(); }, 350));
      $('#cg', root).addEventListener('change', function (e) { f.segmen = e.target.value; f.halaman = 1; muat(); }); $('#cw', root).addEventListener('change', function (e) { f.statusWA = e.target.value; f.halaman = 1; muat(); });
      chips(); await A.call('crm.sync', {}); kpiMuat(); muat();
    }
  };
})();
