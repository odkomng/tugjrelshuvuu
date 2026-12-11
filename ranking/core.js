/* Түгжрэл шувуу — нийтлэг ранкингийн цөм.
   Тоглоом (index.html), ранкингийн хуудас (ranking/index.html), GitHub Actions (ranking/update.js) гурвуулаа үүнийг ашиглана.

   Урсгал:
   1. Тоглогч бүр төхөөрөмж дээрээ ECDSA түлхүүр үүсгэнэ. Түүний хэш нь тоглогчийн id болно.
   2. Шинэ дээд оноогоо гарын үсэг зурж ntfy.sh сэдэв рүү илгээнэ (бүртгэл, нууц үг шаардлагагүй).
      Мессежийг 70 цагийн хойшлуулсан хүргэлттэй илгээдэг тул ntfy.sh түүнийг ~3.4 хоног хадгална
      (энгийн мессежийг 12 цаг л хадгалдаг). Унших үед sched=1 гэж хүргэгдээгүйг нь ч авна.
   3. GitHub Actions 30 минут тутам шинэ мессежүүдийг шалгаж data/scores.json-д нэгтгэнэ.
   4. Тоглоом ба ранкингийн хуудас тэр файлыг уншаад, сүүлийн мессежүүдийг өөрсдөө нэмж харуулна.
   Гарын үсэг таарахгүй, хэтэрсэн оноотой мессежийг хаяна. Хэн нэгэн өөр тоглогчийн нэрийг сольж чадахгүй. */
(function (root) {
  'use strict';

  const CFG = {
    topic: 'tugjrelshuvuu-rank-k7q2m9',
    ntfy: 'https://ntfy.sh',
    data: 'https://raw.githubusercontent.com/odkomng/tugjrelshuvuu/main/data/scores.json',
    keep: { endless: 500, time: 500, daily: 200 },
    days: 14,
    maxScore: 999,
    delay: '70h'
  };
  const BACKUP = 3 * 86400 + 129600; // хойшлуулсан хүргэлт + цагийн зөрүү
  const MODES = ['endless', 'time', 'daily'];
  const ALG = { name: 'ECDSA', namedCurve: 'P-256' };
  const SIG = { name: 'ECDSA', hash: 'SHA-256' };
  const RE_COORD = /^[A-Za-z0-9_-]{43}$/;
  const RE_SIG = /^[A-Za-z0-9_-]{86}$/;
  const RE_ID = /^[A-Za-z0-9_-]{16}$/;
  const RE_DAY = /^\d{4}-\d{2}-\d{2}$/;

  function subtle() {
    if (root.crypto && root.crypto.subtle) return root.crypto.subtle;
    try { return require('crypto').webcrypto.subtle; } catch (e) { return null; }
  }
  function supported() {
    return !!(subtle() && typeof fetch === 'function' && typeof TextEncoder !== 'undefined' && root.isSecureContext !== false);
  }
  const enc = s => new TextEncoder().encode(s);
  function b64u(buf) {
    const b = new Uint8Array(buf); let s = '';
    for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64u(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const r = atob(s), o = new Uint8Array(r.length);
    for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
    return o;
  }
  const num = v => { v = Math.floor(Number(v)); return isFinite(v) && v > 0 ? v : 0; };
  const nowSec = () => Math.floor(Date.now() / 1000);

  // Нэр: удирдах тэмдэгт, < >, үл харагдах/чиглэл солих тэмдэгтийг хасаад 16 тэмдэгтэд багтаана
  function cleanName(s) {
    s = String(s == null ? '' : s)
      .replace(/[\u0000-\u001f\u007f-\u009f<>\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '')
      .replace(/\s+/g, ' ').trim();
    return Array.from(s).slice(0, 16).join('').trim();
  }
  function dayStart(d) { return Date.parse(d + 'T00:00:00+08:00') / 1000; }
  // Өдрийн сорилын огноо илгээсэн цагтай ойролцоо байх ёстой (цагийн бүсийн зөрүүг тооцож)
  function dayOK(d, t) {
    if (typeof d !== 'string' || !RE_DAY.test(d)) return false;
    const s = dayStart(d);
    return isFinite(s) && t >= s - 129600 && t <= s + 216000;
  }
  const dayKeep = (d, now) => dayStart(d) >= now - CFG.days * 86400;

  function emptyState() { return { v: 1, updated: 0, last: '', ban: [], players: {}, endless: [], time: [], daily: {} }; }
  function rowsOf(L) {
    if (!Array.isArray(L)) return [];
    const out = [];
    for (const r of L) {
      if (!r || !RE_ID.test(r.id)) continue;
      const s = num(r.s);
      if (s < 1 || s > CFG.maxScore) continue;
      out.push({ id: r.id, s, t: num(r.t) });
    }
    return out;
  }
  // Файлаас уншсан өгөгдлийг шалгаж цэвэрлэнэ (гараар засварласан ч эвдрэхгүй)
  function normState(o) {
    const st = emptyState();
    if (!o || typeof o !== 'object') return st;
    st.updated = num(o.updated);
    st.last = typeof o.last === 'string' && /^[A-Za-z0-9]{1,40}$/.test(o.last) ? o.last : '';
    st.ban = Array.isArray(o.ban) ? o.ban.filter(b => typeof b === 'string' && RE_ID.test(b)) : [];
    if (o.players && typeof o.players === 'object') {
      for (const id of Object.keys(o.players)) {
        const p = o.players[id];
        if (!RE_ID.test(id) || !p || typeof p !== 'object') continue;
        const n = cleanName(p.n);
        if (n) st.players[id] = { n, nt: num(p.nt) };
      }
    }
    st.endless = rowsOf(o.endless);
    st.time = rowsOf(o.time);
    if (o.daily && typeof o.daily === 'object') {
      for (const d of Object.keys(o.daily)) if (RE_DAY.test(d)) st.daily[d] = rowsOf(o.daily[d]);
    }
    return st;
  }

  // ntfy-ийн нэг мөрийг шалгана (гарын үсгийг тусад нь verify() шалгана)
  function parseRec(o) {
    if (!o || o.event !== 'message' || typeof o.message !== 'string' || o.message.length > 3000 || typeof o.time !== 'number') return null;
    let m, p;
    try { m = JSON.parse(o.message); } catch (e) { return null; }
    if (!m || m.v !== 1 || !RE_COORD.test(m.x) || !RE_COORD.test(m.y) || !RE_SIG.test(m.g) || typeof m.p !== 'string' || m.p.length > 800) return null;
    try { p = JSON.parse(m.p); } catch (e) { return null; }
    if (!p || typeof p !== 'object') return null;
    const t = Number(p.t);
    if (!isFinite(t)) return null;
    const ts = Math.floor(t / 1000);
    // ntfy-ийн time нь хүргэх цаг: хойшлуулсан мессеж гарын үсэг зурснаас 70 цагийн дараа хүргэгдэнэ
    if (ts > o.time + 129600 || ts < o.time - BACKUP || ts > nowSec() + 129600) return null;
    const n = cleanName(p.n);
    const r = { mid: String(o.id || ''), time: Math.min(Math.floor(o.time), ts), x: m.x, y: m.y, g: m.g, p: m.p, a: p.a, t, n: n.length >= 2 ? n : '' };
    if (p.a === 's') {
      if (MODES.indexOf(p.m) < 0) return null;
      const s = Number(p.s);
      if (!(s >= 1 && s <= CFG.maxScore && Math.floor(s) === s)) return null;
      r.m = p.m; r.s = s;
      if (p.m === 'daily') { if (!dayOK(p.d, ts)) return null; r.d = p.d; }
    } else if (p.a === 'n') {
      if (!r.n) return null;
    } else return null;
    return r;
  }

  function idOf(x, y) { return subtle().digest('SHA-256', enc(x + '.' + y)).then(h => b64u(h).slice(0, 16)); }
  const vcache = new Map();
  function verify(r) {
    const k = r.mid + ':' + r.g;
    if (vcache.has(k)) return vcache.get(k);
    const S = subtle();
    const pr = !S ? Promise.resolve(null) :
      S.importKey('jwk', { kty: 'EC', crv: 'P-256', x: r.x, y: r.y, ext: true }, ALG, false, ['verify'])
        .then(key => S.verify(SIG, key, unb64u(r.g), enc(r.p)))
        .then(ok => ok ? idOf(r.x, r.y) : null)
        .catch(() => null);
    vcache.set(k, pr);
    return pr;
  }

  // create=true үед тухайн өдрийн жагсаалт байхгүй бол үүсгэнэ
  function board(st, m, d, create) {
    if (m === 'daily') return st.daily[d] || (create ? (st.daily[d] = []) : []);
    return st[m] || [];
  }
  // Нэг шалгагдсан мессежийг төлөвт нэмнэ. Өөрчлөлт гарвал true.
  function apply(st, id, r) {
    if (st.ban.indexOf(id) >= 0) return false;
    let ch = false;
    const pl = st.players[id];
    if (r.n && (!pl || r.t > pl.nt)) { st.players[id] = { n: r.n, nt: r.t }; ch = true; }
    if (r.a === 's') {
      const L = board(st, r.m, r.d, true);
      const row = L.find(e => e.id === id);
      if (!row) { L.push({ id, s: r.s, t: r.time }); ch = true; }
      else if (r.s > row.s) { row.s = r.s; row.t = r.time; ch = true; }
    }
    return ch;
  }
  const cmp = (a, b) => b.s - a.s || a.t - b.t || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  // Эрэмбэлж, давхардал/хоригтой/хуучин өгөгдлийг цэвэрлэнэ
  function finish(st, now) {
    now = now || nowSec();
    const ban = new Set(st.ban), used = new Set();
    const fix = (L, keep) => {
      const best = new Map();
      for (const r of L) { if (ban.has(r.id)) continue; const o = best.get(r.id); if (!o || cmp(r, o) < 0) best.set(r.id, r); }
      const out = Array.from(best.values()).sort(cmp).slice(0, keep);
      out.forEach(r => used.add(r.id));
      return out;
    };
    st.endless = fix(st.endless, CFG.keep.endless);
    st.time = fix(st.time, CFG.keep.time);
    for (const d of Object.keys(st.daily)) {
      if (!dayKeep(d, now)) { delete st.daily[d]; continue; }
      st.daily[d] = fix(st.daily[d], CFG.keep.daily);
      if (!st.daily[d].length) delete st.daily[d];
    }
    for (const id of Object.keys(st.players)) if (!used.has(id)) delete st.players[id];
    return st;
  }

  // Мөр бүр тусдаа байхаар бичнэ — GitHub дээр өөрчлөлт нь цэвэрхэн харагдана
  function serialize(st) {
    const J = JSON.stringify, out = ['{'];
    out.push('  "v": 1,');
    out.push('  "updated": ' + (st.updated || 0) + ',');
    out.push('  "last": ' + J(st.last || '') + ',');
    out.push('  "ban": ' + J(st.ban || []) + ',');
    const block = (key, lines, comma) => {
      if (!lines.length) { out.push('  ' + J(key) + ': ' + (key === 'players' || key === 'daily' ? '{}' : '[]') + comma); return; }
      out.push('  ' + J(key) + ': ' + (key === 'players' ? '{' : '['));
      lines.forEach((l, i) => out.push('    ' + l + (i < lines.length - 1 ? ',' : '')));
      out.push('  ' + (key === 'players' ? '}' : ']') + comma);
    };
    const row = r => J({ id: r.id, s: r.s, t: r.t });
    block('players', Object.keys(st.players).sort().map(id => J(id) + ': ' + J({ n: st.players[id].n, nt: st.players[id].nt })), ',');
    block('endless', st.endless.map(row), ',');
    block('time', st.time.map(row), ',');
    const days = Object.keys(st.daily).sort().reverse();
    if (!days.length) out.push('  "daily": {}');
    else {
      out.push('  "daily": {');
      days.forEach((d, i) => {
        const L = st.daily[d];
        out.push('    ' + J(d) + ': [');
        L.forEach((r, j) => out.push('      ' + row(r) + (j < L.length - 1 ? ',' : '')));
        out.push('    ]' + (i < days.length - 1 ? ',' : ''));
      });
      out.push('  }');
    }
    out.push('}');
    return out.join('\n') + '\n';
  }
  // updated/last-гүйгээр агуулгыг харьцуулах
  function content(st) { return serialize(Object.assign({}, st, { updated: 0, last: '' })); }

  function fetchT(url, opt, ms) {
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const tm = setTimeout(() => { if (ac) ac.abort(); }, ms || 10000);
    return fetch(url, Object.assign({}, opt || {}, ac ? { signal: ac.signal } : {})).finally(() => clearTimeout(tm));
  }
  function parseNDJSON(txt) {
    const out = [];
    for (let l of String(txt || '').split('\n')) { l = l.trim(); if (!l) continue; try { out.push(JSON.parse(l)); } catch (e) {} }
    return out;
  }
  function fetchInbox(since, ms) {
    const u = CFG.ntfy + '/' + CFG.topic + '/json?poll=1&sched=1&since=' + encodeURIComponent(since || 'all');
    return fetchT(u, { method: 'GET', cache: 'no-store' }, ms || 9000).then(r => {
      if (!r.ok) throw new Error('ntfy ' + r.status);
      return r.text();
    }).then(parseNDJSON);
  }
  const idMemo = new Map();
  function idCached(x, y) { const k = x + '.' + y; if (!idMemo.has(k)) idMemo.set(k, idOf(x, y)); return idMemo.get(k); }
  function wouldChange(st, id, r) {
    if (st.ban.indexOf(id) >= 0) return false;
    const pl = st.players[id];
    if (r.n && (!pl || r.t > pl.nt)) return true;
    if (r.a !== 's') return false;
    const row = board(st, r.m, r.d).find(e => e.id === id);
    return !row || r.s > row.s;
  }
  // ntfy-ийн мөрүүдийг шалгаж төлөвт нэгтгэнэ
  function mergeInbox(st, lines) {
    const recs = [];
    let last = '';
    const seen = new Set();
    for (const o of lines) {
      if (o && o.id && o.event === 'message') last = String(o.id);
      const r = parseRec(o);
      if (r && !seen.has(r.g)) { seen.add(r.g); recs.push(r); } // нөөц хуулбар нь ижил гарын үсэгтэй
    }
    // Төлөвт нөлөөлөхгүй (бага оноо, хуучин нэр, давхар) мессежийн гарын үсгийг шалгах шаардлагагүй.
    // Оноо зөвхөн өсдөг, nt зөвхөн ахидаг тул эхний төлөвөөр шийдэхэд аюулгүй.
    return Promise.all(recs.map(r => idCached(r.x, r.y))).then(pre => {
      const need = recs.map((r, i) => wouldChange(st, pre[i], r));
      return Promise.all(recs.map((r, i) => need[i] ? verify(r) : null)).then(ids => {
        let changed = 0, valid = 0;
        recs.forEach((r, i) => { if (!ids[i]) return; valid++; if (apply(st, ids[i], r)) changed++; });
        return { changed, valid, count: lines.length, skipped: need.filter(x => !x).length, last };
      });
    });
  }
  function getJSON(urls, ms) {
    let i = 0;
    const next = () => {
      if (i >= urls.length) return Promise.reject(new Error('no data'));
      const u = urls[i++];
      return fetchT(u, { method: 'GET', cache: 'no-store' }, ms || 9000)
        .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .catch(next);
    };
    return next();
  }
  function savedOf(st, id) {
    const pick = L => { const r = (L || []).find(e => e.id === id); return r ? r.s : 0; };
    const out = { endless: pick(st.endless), time: pick(st.time), daily: {} };
    for (const d of Object.keys(st.daily)) { const s = pick(st.daily[d]); if (s) out.daily[d] = s; }
    return out;
  }
  // Браузерт: GitHub дээрх файл + сүүлийн мессежүүд → бүрэн ранкинг
  function load(opt) {
    opt = opt || {};
    const urls = [CFG.data + '?t=' + Math.floor(Date.now() / 60000)].concat(opt.extra || []);
    return getJSON(urls).then(normState, () => null).then(file => {
      const st = file || emptyState();
      // GitHub-д аль хэдийн хадгалагдсан өөрийн оноо (дахин илгээх эсэхийг шийдэхэд)
      if (file && opt.me) st.saved = savedOf(st, opt.me);
      return fetchInbox(st.last || 'all').then(lines => mergeInbox(st, lines).then(() => { st.live = true; }), e => {
        if (!file) throw e;
        st.live = false;
      }).then(() => { st.file = !!file; finish(st); return st; });
    });
  }

  // Тоглогчийн түлхүүр: хадгалсан байвал ачаална, үгүй бол шинээр үүсгэнэ
  function keys(stored) {
    const S = subtle();
    if (!S) return Promise.reject(new Error('no crypto'));
    const ok = stored && RE_COORD.test(stored.x) && RE_COORD.test(stored.y) && RE_COORD.test(stored.d);
    const imp = ok
      ? S.importKey('jwk', { kty: 'EC', crv: 'P-256', x: stored.x, y: stored.y, d: stored.d, ext: true }, ALG, false, ['sign'])
          .then(priv => ({ priv, x: stored.x, y: stored.y, d: stored.d, fresh: false }))
      : Promise.reject(new Error('none'));
    return imp.catch(() => S.generateKey(ALG, true, ['sign', 'verify'])
      .then(kp => S.exportKey('jwk', kp.privateKey).then(j => ({ priv: kp.privateKey, x: j.x, y: j.y, d: j.d, fresh: true }))))
      .then(k => idOf(k.x, k.y).then(id => { k.id = id; return k; }));
  }
  function sign(k, payload) {
    const p = JSON.stringify(payload);
    return subtle().sign(SIG, k.priv, enc(p)).then(sig => JSON.stringify({ v: 1, x: k.x, y: k.y, p, g: b64u(sig) }));
  }
  // 70 цагийн хойшлуулсан хүргэлттэй илгээнэ (ntfy.sh ~3.4 хоног хадгална). Болохгүй бол энгийнээр.
  function post(msg, ms) {
    const send = q => fetchT(CFG.ntfy + '/' + CFG.topic + q, { method: 'POST', body: msg }, ms || 10000).then(r => {
      if (!r.ok) throw new Error('ntfy ' + r.status);
      return true;
    });
    return send('?delay=' + encodeURIComponent(CFG.delay)).catch(e => {
      if (/ntfy 429/.test(String(e && e.message))) throw e;
      return send('');
    });
  }
  function rankOf(L, id) { for (let i = 0; i < L.length; i++) if (L[i].id === id) return i + 1; return 0; }
  function nameOf(st, id) { const p = st.players[id]; return p && p.n ? p.n : 'Шувуу'; }

  const API = {
    CFG, MODES, supported, cleanName, dayOK, emptyState, normState, parseRec, verify, idOf, apply, finish,
    serialize, content, parseNDJSON, fetchInbox, mergeInbox, load, keys, sign, post, board, rankOf, nameOf
  };
  root.TJRank = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
