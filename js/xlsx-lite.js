/* xlsx-lite.js — pembaca & penulis .xlsx ringan (tanpa pustaka pihak ketiga).
   Baca: sheet pertama, teks/angka/shared strings/inline strings (DecompressionStream + DOMParser bawaan peramban).
   Tulis: berkas .xlsx valid (ZIP tanpa kompresi) dengan gaya header & kolom bertipe teks (NIS/WA tidak berubah jadi angka). */
(function (root) {
  const enc = new TextEncoder(), dec = new TextDecoder('utf-8');
  const CRC = (function () { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function concat(list) { let n = 0; list.forEach(function (a) { n += a.length; }); const o = new Uint8Array(n); let p = 0; list.forEach(function (a) { o.set(a, p); p += a.length; }); return o; }
  function colName(i) { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function colIndex(ref) { const m = /^([A-Z]+)/.exec(ref); let n = 0; for (let i = 0; i < m[1].length; i++) n = n * 26 + (m[1].charCodeAt(i) - 64); return n - 1; }
  const xesc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  const bersih = function (s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, ''); };

  // ---------------------------------------------------------------- ZIP (baca)
  async function inflateRaw(u8) {
    if (typeof DecompressionStream === 'undefined') throw new Error('Peramban Anda belum mendukung pembacaan Excel. Simpan berkas sebagai CSV, atau perbarui peramban.');
    const ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter(); w.write(u8); w.close();
    return new Uint8Array(await new Response(ds.readable).arrayBuffer());
  }
  function bukaZip(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let e = u8.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('Berkas bukan .xlsx yang valid (mungkin .xls lama atau rusak).');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const files = {};
    for (let i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
      files[dec.decode(u8.subarray(p + 46, p + 46 + nlen))] = { method: method, csize: csize, lho: lho };
      p += 46 + nlen + elen + clen;
    }
    return {
      ada: function (nama) { return !!files[nama]; },
      baca: async function (nama) {
        const f = files[nama]; if (!f) return null;
        const start = f.lho + 30 + dv.getUint16(f.lho + 26, true) + dv.getUint16(f.lho + 28, true), data = u8.subarray(start, start + f.csize);
        return dec.decode(f.method === 0 ? data : await inflateRaw(data));
      }
    };
  }
  function xml(teks) {
    const d = new DOMParser().parseFromString(teks, 'application/xml');
    if (d.getElementsByTagName('parsererror').length) throw new Error('Isi berkas Excel tidak dapat dibaca.');
    return d;
  }
  function teksT(el) { let s = ''; const ts = el.getElementsByTagName('t'); for (let i = 0; i < ts.length; i++) { const pn = ts[i].parentNode.nodeName; if (pn === 'rPh') continue; s += ts[i].textContent; } return s; }
  function angka(v) { if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(v)) { const n = Number(v); if (Number.isInteger(n) && Math.abs(n) < 1e21) return String(n); } return v; }

  /** Membaca sheet pertama -> { nama, rows: string[][] } */
  async function read(buf) {
    const z = bukaZip(buf);
    if (!z.ada('xl/workbook.xml')) throw new Error('Berkas bukan .xlsx yang valid.');
    const wb = xml(await z.baca('xl/workbook.xml')), sh = wb.getElementsByTagName('sheet')[0];
    if (!sh) throw new Error('Berkas Excel tidak memiliki lembar kerja.');
    let path = 'xl/worksheets/sheet1.xml'; const rid = sh.getAttribute('r:id'), relTxt = await z.baca('xl/_rels/workbook.xml.rels');
    if (rid && relTxt) { const rels = xml(relTxt).getElementsByTagName('Relationship'); for (let i = 0; i < rels.length; i++) if (rels[i].getAttribute('Id') === rid) { const t = rels[i].getAttribute('Target'); path = t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t; } }
    const sstTxt = await z.baca('xl/sharedStrings.xml'), sst = [];
    if (sstTxt) { const si = xml(sstTxt).getElementsByTagName('si'); for (let i = 0; i < si.length; i++) sst.push(teksT(si[i])); }
    const sx = await z.baca(path); if (!sx) throw new Error('Lembar kerja pertama tidak ditemukan.');
    const rowsEl = xml(sx).getElementsByTagName('row'), rows = []; let seq = 0;
    for (let i = 0; i < rowsEl.length; i++) {
      const rn = rowsEl[i].getAttribute('r') ? Number(rowsEl[i].getAttribute('r')) - 1 : seq; seq = rn + 1; const arr = [], cs = rowsEl[i].getElementsByTagName('c');
      for (let j = 0; j < cs.length; j++) {
        const c = cs[j], ref = c.getAttribute('r'), ci = ref ? colIndex(ref) : arr.length, t = c.getAttribute('t'), vEl = c.getElementsByTagName('v')[0]; let val = '';
        if (t === 'inlineStr') val = teksT(c);
        else if (vEl) { const v = vEl.textContent; val = t === 's' ? (sst[Number(v)] || '') : t === 'b' ? (v === '1' ? 'TRUE' : 'FALSE') : (t === 'str' || t === 'e') ? v : angka(v); }
        while (arr.length < ci) arr.push(''); arr[ci] = String(val).trim();
      }
      while (rows.length < rn) rows.push([]); rows[rn] = arr;
    }
    while (rows.length && rows[rows.length - 1].join('') === '') rows.pop();
    return { nama: sh.getAttribute('name') || 'Sheet1', rows: rows };
  }

  // ---------------------------------------------------------------- ZIP (tulis, tanpa kompresi) & XLSX
  function zip(files) {
    const parts = [], central = []; let offset = 0;
    files.forEach(function (f) {
      const nm = enc.encode(f.name), crc = crc32(f.data), size = f.data.length, lh = new Uint8Array(30 + nm.length), dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true); dv.setUint16(8, 0, true); dv.setUint16(10, 0, true); dv.setUint16(12, 0x21, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, size, true); dv.setUint32(22, size, true); dv.setUint16(26, nm.length, true); dv.setUint16(28, 0, true); lh.set(nm, 30);
      const ch = new Uint8Array(46 + nm.length), cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, 0, true); cv.setUint16(14, 0x21, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, size, true); cv.setUint32(24, size, true); cv.setUint16(28, nm.length, true); cv.setUint32(42, offset, true); ch.set(nm, 46);
      parts.push(lh, f.data); central.push(ch); offset += lh.length + size;
    });
    const cd = concat(central), eo = new Uint8Array(22), ev = new DataView(eo.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, cd.length, true); ev.setUint32(16, offset, true);
    return concat(parts.concat([cd, eo]));
  }
  const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', HDR = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const STYLES = HDR + '<styleSheet xmlns="' + NS + '"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1B2A4A"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  function sheetXml(sh) {
    const teks = sh.teks !== false, head = sh.header !== false, w = sh.widths || [];
    let x = HDR + '<worksheet xmlns="' + NS + '">' + (head ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' : '');
    if (w.length) x += '<cols>' + w.map(function (v, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + v + '" customWidth="1"' + (teks ? ' style="2"' : '') + '/>'; }).join('') + '</cols>';
    x += '<sheetData>';
    sh.rows.forEach(function (r, ri) {
      x += '<row r="' + (ri + 1) + '">';
      r.forEach(function (v, ci) { if (v === '' || v == null) return; x += '<c r="' + colName(ci) + (ri + 1) + '" t="inlineStr"' + (ri === 0 && head ? ' s="1"' : teks ? ' s="2"' : '') + '><is><t xml:space="preserve">' + xesc(bersih(v)) + '</t></is></c>'; });
      x += '</row>';
    });
    return x + '</sheetData></worksheet>';
  }
  /** sheets: [{ name, rows:[[..]], widths:[..], header:true, teks:true }] -> Uint8Array .xlsx */
  function buildBytes(sheets) {
    const nama = sheets.map(function (s, i) { return xesc(String(s.name || 'Sheet' + (i + 1)).replace(/[\[\]\*\?\/\\:]/g, ' ').slice(0, 31)); }), f = [];
    f.push({ name: '[Content_Types].xml', data: enc.encode(HDR + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>') });
    f.push({ name: '_rels/.rels', data: enc.encode(HDR + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') });
    f.push({ name: 'xl/workbook.xml', data: enc.encode(HDR + '<workbook xmlns="' + NS + '" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + nama.map(function (n, i) { return '<sheet name="' + n + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>') });
    f.push({ name: 'xl/_rels/workbook.xml.rels', data: enc.encode(HDR + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>') });
    f.push({ name: 'xl/styles.xml', data: enc.encode(STYLES) });
    sheets.forEach(function (s, i) { f.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: enc.encode(sheetXml(s)) }); });
    return zip(f);
  }
  const MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const api = { read: read, buildBytes: buildBytes, build: function (sheets) { return new Blob([buildBytes(sheets)], { type: MIME }); }, MIME: MIME };
  root.XlsxLite = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
