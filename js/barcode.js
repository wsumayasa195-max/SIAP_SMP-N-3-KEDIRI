/* barcode.js — Code 128 (set B) -> SVG, dan QR -> SVG (memakai vendor/qrcode.js). */
(function () {
  const PATTERNS = ['212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112'];
  function code128(text) {
    const codes = [104]; let sum = 104;
    String(text).split('').forEach(function (ch, i) { const v = ch.charCodeAt(0) - 32; if (v < 0 || v > 94) throw new Error('Karakter tidak didukung Code 128B'); codes.push(v); sum += v * (i + 1); });
    codes.push(sum % 103); codes.push(106);
    let bars = ''; codes.forEach(function (c) { bars += PATTERNS[c]; });
    return bars;
  }
  /** SVG Code 128. opsi: tinggi, modul(lebar 1 modul), warna, tanpaTeks */
  function barcodeSvg(text, o) {
    o = o || {}; const bars = code128(text), m = o.modul || 1.6, quiet = 10 * m; let x = quiet, rect = '';
    bars.split('').forEach(function (w, i) { const wd = Number(w) * m; if (i % 2 === 0) rect += '<rect x="' + x.toFixed(2) + '" y="0" width="' + wd.toFixed(2) + '" height="' + (o.tinggi || 44) + '" fill="' + (o.warna || '#0A1A3A') + '"/>'; x += wd; });
    const W = x + quiet, H = (o.tinggi || 44) + (o.tanpaTeks ? 0 : 13);
    return '<svg class="barcode" viewBox="0 0 ' + W.toFixed(1) + ' ' + H + '" preserveAspectRatio="' + (o.stretch ? 'none' : 'xMidYMid meet') + '" role="img" aria-label="Barcode ' + String(text).replace(/"/g, '') + '">' + rect + (o.tanpaTeks ? '' : '<text x="' + (W / 2).toFixed(1) + '" y="' + (H - 2) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" fill="' + (o.warna || '#0A1A3A') + '">' + String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>') + '</svg>';
  }
  function qrSvg(text, o) {
    o = o || {}; const q = window.qrcode(0, 'M'); q.addData(String(text)); q.make();
    const n = q.getModuleCount(), quiet = 2; let p = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += 'M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z';
    const S = n + quiet * 2;
    return '<svg class="qr" viewBox="0 0 ' + S + ' ' + S + '" shape-rendering="crispEdges" role="img" aria-label="Kode QR"><rect width="' + S + '" height="' + S + '" fill="#fff"/><path d="' + p + '" fill="' + (o.warna || '#0A1A3A') + '"/></svg>';
  }
  window.Barcode = { code128: code128, svg: barcodeSvg, qr: qrSvg };
})();
