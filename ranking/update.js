#!/usr/bin/env node
/* GitHub Actions үүнийг 30 минут тутам ажиллуулна (.github/workflows/ranking.yml).
   ntfy.sh дээр ирсэн шинэ оноонуудыг шалгаад data/scores.json-д нэгтгэнэ.
   Гараар туршихдаа: node ranking/update.js */
'use strict';
const fs = require('fs');
const path = require('path');
const R = require('./core.js');

const FILE = path.join(__dirname, '..', 'data', 'scores.json');
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function inbox(since) {
  let err;
  for (let i = 0; i < 3; i++) {
    try { return await R.fetchInbox(since, 20000); } catch (e) { err = e; await sleep(4000 * (i + 1)); }
  }
  throw err;
}

(async () => {
  let st = R.emptyState();
  if (fs.existsSync(FILE)) {
    try { st = R.normState(JSON.parse(fs.readFileSync(FILE, 'utf8'))); }
    catch (e) { console.error('data/scores.json уншигдсангүй:', e.message); process.exit(1); }
  }
  const before = R.content(st);
  const now = Math.floor(Date.now() / 1000);

  let lines;
  try { lines = await inbox(st.last || 'all'); }
  catch (e) { console.log('ntfy.sh-тэй холбогдсонгүй, дараа дахин оролдоно:', e.message); return; }

  const res = await R.mergeInbox(st, lines);
  R.finish(st, now);
  const changed = R.content(st) !== before;
  console.log(`Мессеж: ${res.count}, зөв: ${res.valid}, шинэчлэл: ${res.changed}`);

  // Агуулга өөрчлөгдсөн, эсвэл олон мессеж хуримтлагдсан үед л файлыг бичнэ
  if (!changed && !(res.last && res.last !== st.last && res.count >= 20)) {
    console.log('Шинэ оноо алга.');
    return;
  }
  if (res.last) st.last = res.last;
  if (changed) st.updated = now;
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, R.serialize(st));
  console.log('data/scores.json шинэчлэгдлээ.');
})().catch(e => { console.error(e); process.exit(1); });
