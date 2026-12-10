/**
 * Түгжрэл шувуу: нийтлэг ранкинг (Google Sheets + Apps Script).
 * Тохируулах заавар: README.md → «Ранкинг тохируулах».
 * Оноо "scores" хуудсанд хадгалагдана: тоглогч бүрийн горим тус бүрийн хамгийн өндөр оноо нэг мөрөнд.
 */
const SHEET_NAME = 'scores';
const MODES = ['endless', 'time', 'daily'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange('A:D').setNumberFormat('@');
    sh.appendRow(['pid', 'name', 'mode', 'day', 'score', 'zone', 'skin', 'updated']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const mode = MODES.indexOf(p.mode) >= 0 ? p.mode : 'endless';
  const day = mode === 'daily' ? String(p.day || '').slice(0, 10) : '';
  return json_(top_(mode, day, String(p.pid || '')));
}

function doPost(e) {
  let d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false }); }
  const pid = /^p[a-z0-9]{6,20}$/.test(String(d.pid || '')) ? String(d.pid) : '';
  const name = clean_(d.name);
  if (!pid || name.length < 2) return json_({ ok: false });
  const mode = MODES.indexOf(d.mode) >= 0 ? d.mode : '';
  const day = mode === 'daily' ? String(d.day || '').slice(0, 10) : '';
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_();
    const vals = sh.getDataRange().getValues();
    if (d.action === 'rename') {
      for (let i = 1; i < vals.length; i++) if (vals[i][0] === pid) sh.getRange(i + 1, 2).setValue(name);
      return json_({ ok: true });
    }
    const score = Math.floor(Number(d.score));
    if (!mode || !(score > 0 && score <= 999) || (mode === 'daily' && !/^\d{4}-\d{2}-\d{2}$/.test(day))) return json_({ ok: false });
    const zone = Math.max(0, Math.min(3, Math.floor(Number(d.zone) || 0)));
    const skin = String(d.skin || '').replace(/[^a-z]/g, '').slice(0, 12);
    let row = -1;
    for (let i = 1; i < vals.length; i++) {
      if (vals[i][0] === pid && vals[i][2] === mode && dayStr_(vals[i][3]) === day) { row = i; break; }
    }
    if (row < 0) {
      sh.appendRow([pid, name, mode, day, score, zone, skin, new Date()]);
    } else {
      sh.getRange(row + 1, 2).setValue(name);
      if (score > Number(vals[row][4])) sh.getRange(row + 1, 5, 1, 4).setValues([[score, zone, skin, new Date()]]);
    }
  } finally {
    lock.releaseLock();
  }
  return json_(top_(mode, day, pid));
}

function top_(mode, day, pid) {
  const rows = sheet_().getDataRange().getValues().slice(1)
    .filter(function (r) { return r[2] === mode && dayStr_(r[3]) === day && Number(r[4]) > 0; });
  rows.sort(function (a, b) { return (Number(b[4]) - Number(a[4])) || (new Date(a[7]) - new Date(b[7])); });
  const top = rows.slice(0, 10).map(function (r) { return { n: String(r[1]), s: Number(r[4]), me: r[0] === pid }; });
  const i = rows.findIndex(function (r) { return r[0] === pid; });
  return { ok: true, top: top, me: i >= 0 ? { rank: i + 1, s: Number(rows[i][4]) } : null, total: rows.length };
}

function dayStr_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return String(v || '');
}

function clean_(s) {
  return String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/^[=+\-@\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, 16);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
