/* api.js — klien REST untuk Google Apps Script.
   - POST text/plain (tanpa preflight CORS), token di body
   - dedupe permintaan identik, retry ringan saat server sibuk
   - cache stale-while-revalidate (localStorage per pengguna)
   - warm-up server saat halaman dibuka */
(function () {
  const CFG = window.APP_CONFIG;
  const S = { token: null, user: null };
  const inflight = {};
  const Perf = { log: [] };

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem('siap.' + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('siap.' + k, JSON.stringify(v)); } catch (e) { /* penuh / privat */ } },
    del(k) { try { localStorage.removeItem('siap.' + k); } catch (e) { /* abaikan */ } }
  };

  function configured() { return CFG.GAS_URL && CFG.GAS_URL.indexOf('GANTI_DENGAN') < 0; }

  async function call(action, data, opts) {
    opts = opts || {};
    if (!configured()) return { success: false, message: 'GAS_URL belum diisi di js/config.js.', code: 'CONFIG' };
    const t0 = performance.now();
    let res, tries = 0;
    while (true) {
      try {
        const r = await fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, token: S.token, data: data || {} }), redirect: 'follow' });
        res = await r.json();
      } catch (e) {
        res = { success: false, message: navigator.onLine ? 'Tidak dapat terhubung ke server. Coba lagi.' : 'Anda sedang offline.', code: 'NET' };
      }
      if (res.code === 'BUSY' && tries < 2 && !opts.noRetry) { tries++; await new Promise(function (r) { setTimeout(r, 700 * tries); }); continue; }
      break;
    }
    Perf.log.push({ action: action, total: Math.round(performance.now() - t0), server: res.ms }); if (Perf.log.length > 60) Perf.log.shift();
    if (res && res.code === 'AUTH' && S.token) { API.onAuthLost && API.onAuthLost(); }
    return res;
  }

  /** api(action, data) — permintaan identik yang sedang berjalan digabung. */
  function api(action, data, opts) {
    const k = action + '|' + JSON.stringify(data || {});
    if (inflight[k]) return inflight[k];
    return (inflight[k] = call(action, data, opts).finally(function () { delete inflight[k]; }));
  }

  /** Stale-while-revalidate: tampilkan cache dulu, lalu segarkan. cb(res, dariCache) */
  async function swr(action, data, cb, ttlMenit) {
    const key = 'swr.' + (S.user ? S.user.role + '.' + S.user.username : 'anon') + '.' + action + '.' + JSON.stringify(data || {});
    const c = store.get(key);
    if (c && c.res && c.res.success) cb(c.res, true);
    const fresh = !c || !ttlMenit || (Date.now() - c.t) > ttlMenit * 60000;
    if (!fresh && c) return c.res;
    const res = await api(action, data);
    if (res.success) store.set(key, { t: Date.now(), res: res });
    cb(res, false);
    return res;
  }
  function bersihCache() { Object.keys(localStorage).filter(function (k) { return k.indexOf('siap.swr.') === 0; }).forEach(function (k) { localStorage.removeItem(k); }); }

  function setSession(token, user) { S.token = token; S.user = user; if (token) store.set('sesi', { token: token, user: user }); else { store.del('sesi'); bersihCache(); } }
  function loadSession() { const s = store.get('sesi'); if (s && s.token) { S.token = s.token; S.user = s.user; return s; } return null; }

  function warmup() { if (!configured()) return; try { fetch(CFG.GAS_URL + '?w=pub', { mode: 'no-cors', cache: 'no-store' }); } catch (e) { /* abaikan */ } }

  /** Antrian aksi serupa (mis. banyak foto) digabung ke satu panggilan setelah jeda singkat. */
  const fotoCache = {}, fotoMenunggu = {}; let fotoTimer = null;
  function foto(id) {
    if (!id) return Promise.resolve(null);
    if (fotoCache[id]) return Promise.resolve(fotoCache[id]);
    const mem = store.get('foto.' + id); if (mem) { fotoCache[id] = mem; return Promise.resolve(mem); }
    return new Promise(function (resolve) {
      (fotoMenunggu[id] = fotoMenunggu[id] || []).push(resolve);
      if (fotoTimer) return;
      fotoTimer = setTimeout(async function () {
        fotoTimer = null; const ids = Object.keys(fotoMenunggu).slice(0, 24), cbs = {}; ids.forEach(function (i) { cbs[i] = fotoMenunggu[i]; delete fotoMenunggu[i]; });
        const r = await api('foto.get', { ids: ids });
        ids.forEach(function (i) { const v = r.success ? r.data[i] : null; if (v) { fotoCache[i] = v; if (v.length < 60000) store.set('foto.' + i, v); } cbs[i].forEach(function (f) { f(v || null); }); });
        if (Object.keys(fotoMenunggu).length) { fotoTimer = null; setTimeout(function () { const k = Object.keys(fotoMenunggu)[0]; if (k) { const cbsK = fotoMenunggu[k]; delete fotoMenunggu[k]; foto(k).then(function (v) { cbsK.forEach(function (f) { f(v); }); }); } }, 50); }
      }, 60);
    });
  }

  function bersihCache2(){bersihCache();}
  const API = { bersihCache: bersihCache, call: api, swr: swr, state: S, store: store, setSession: setSession, loadSession: loadSession, warmup: warmup, foto: foto, perf: Perf, configured: configured, onAuthLost: null };
  window.API = API;
})();
