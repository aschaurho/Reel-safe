// ReelSafe ↔ Google Sheet
// Einfügen in deinem Sheet unter: Erweiterungen → Apps Script. Dann als Web-App bereitstellen
// (Ausführen als: Ich · Zugriff: Jeder). Nur wer die Web-App-Adresse UND den Schlüssel unten kennt,
// kann lesen oder schreiben – der Schlüssel steht nur hier und in deiner ReelSafe-App.
var KEY = '__KEY__';
var IG = /instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(?:reels?|p|tv)\/([A-Za-z0-9_-]+)/i;
var ORDER = ['nr', 'added', 'orig', 'url', 'creator', 'category', 'note', 'status', 'implemented'];

function doGet(e) {
  if (!e || !e.parameter || e.parameter.key !== KEY) return out_({ error: 'Falscher Schlüssel' });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tabs = ss.getSheets().map(function (sh) {
    return { name: sh.getName(), values: sh.getDataRange().getDisplayValues() };
  });
  return out_({ ok: true, name: ss.getName(), tabs: tabs });
}

function doPost(e) {
  var body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ error: 'Ungültige Daten' }); }
  if (!body || body.key !== KEY) return out_({ error: 'Falscher Schlüssel' });
  var lock = LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    var res = write_(body.items || []);
    res.catsAdded = addCats_(body.cats || []);
    return out_(res);
  }
  catch (err) { return out_({ error: String(err && err.message || err) }); }
  finally { lock.releaseLock(); }
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function norm_(s) {
  return String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, '');
}
function field_(h) {
  var k = norm_(h);
  if (k.indexOf('url') >= 0 || k.indexOf('link') >= 0) return 'url';
  if (k.indexOf('hinzugef') >= 0) return 'added';
  if (k.indexOf('original') >= 0 || k.indexOf('timestamp') >= 0) return 'orig';
  if (k.indexOf('ersteller') >= 0 || k.indexOf('account') >= 0) return 'creator';
  if (k.indexOf('kategorie') >= 0) return 'category';
  if (k.indexOf('notiz') >= 0 || k.indexOf('hebel') >= 0) return 'note';
  if (k.indexOf('status') >= 0) return 'status';
  if (k.indexOf('umgesetzt') >= 0) return 'implemented';
  if (k.indexOf('beitrag') >= 0 || k === 'nr') return 'nr';
  return null;
}
function colLetter_(n) {
  var s = '';
  for (n = n + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s;
  return s;
}
function hasIg_(row) { return row.some(function (c) { return IG.test(c); }); }

// Tabellenblatt mit der Reels-Datenbank finden
function findSheet_(ss) {
  var sheets = ss.getSheets(), i;
  for (i = 0; i < sheets.length; i++) if (/reels.?datenbank/i.test(sheets[i].getName())) return sheets[i];
  for (i = 0; i < sheets.length; i++) {
    var n = Math.min(60, sheets[i].getLastRow());
    if (n > 0 && sheets[i].getRange(1, 1, n, Math.max(1, sheets[i].getLastColumn())).getDisplayValues().some(hasIg_)) return sheets[i];
  }
  return sheets[0];
}

// Neue Collections in die Kategorienreferenz eintragen (unten anhängen, Bestehendes bleibt)
function addCats_(cats) {
  if (!cats || !cats.length) return 0;
  var sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets(), sh = null, i;
  for (i = 0; i < sheets.length; i++) if (/kategorie/i.test(sheets[i].getName())) { sh = sheets[i]; break; }
  if (!sh) return 0;
  var lastRow = sh.getLastRow(), lastCol = Math.max(sh.getLastColumn(), 3);
  var vals = lastRow ? sh.getRange(1, 1, lastRow, lastCol).getDisplayValues() : [];
  var head = -1, cName = 2, cEmoji = 1, cNr = 0;
  for (i = 0; i < Math.min(vals.length, 5); i++) {
    var k = vals[i].map(norm_), n = k.indexOf('kategorie');
    if (n < 0) n = k.indexOf('collection');
    if (n >= 0) {
      head = i; cName = n; cNr = k.indexOf('nr'); cEmoji = -1;
      for (var j = 0; j < k.length; j++) if (k[j].indexOf('emoji') >= 0) { cEmoji = j; break; }
      break;
    }
  }
  var have = {}, count = 0, last = head;
  for (i = head + 1; i < vals.length; i++) {
    var nm = norm_(vals[i][cName]);
    if (nm) { have[nm] = 1; count++; last = i; }
  }
  var add = cats.filter(function (c) { return c && c.name && !have[norm_(c.name)]; });
  add.forEach(function (c, j) {
    var r = last + 2 + j;
    if (cNr >= 0) sh.getRange(r, cNr + 1).setValue(count + j + 1);
    if (cEmoji >= 0) sh.getRange(r, cEmoji + 1).setValue(c.emoji || '');
    sh.getRange(r, cName + 1).setValue(c.name);
  });
  return add.length;
}

function write_(items) {
  var sh = findSheet_(SpreadsheetApp.getActiveSpreadsheet());
  var lastRow = sh.getLastRow(), lastCol = Math.max(sh.getLastColumn(), 9);
  var vals = lastRow ? sh.getRange(1, 1, lastRow, lastCol).getDisplayValues() : [];
  // Spalten über die Kopfzeile – sonst relativ zur Reel-URL (Standard A–I)
  var col = null, headRow = -1, i, j;
  for (i = 0; i < Math.min(vals.length, 5) && !col; i++) {
    var m = vals[i].map(field_);
    if (m.indexOf('url') >= 0 && m.indexOf('category') >= 0 && !hasIg_(vals[i])) {
      col = {};
      m.forEach(function (f, k) { if (f && col[f] === undefined) col[f] = k; });
      headRow = i;
    }
  }
  if (!col) {
    var u = 3;
    for (i = 0; i < vals.length; i++) {
      for (j = 0; j < vals[i].length; j++) if (IG.test(vals[i][j])) { u = j; break; }
      if (j < vals[i].length) break;
    }
    col = {};
    ORDER.forEach(function (f, k) { if (u - 3 + k >= 0) col[f] = u - 3 + k; });
  }
  // Vorhandene Zeilen nach Kurzcode; letzte Zeile mit Inhalt (vorbereitete Kontrollkästchen zählen nicht)
  var idx = {}, lastData = headRow;
  for (i = headRow + 1; i < vals.length; i++) {
    var mm = String(vals[i][col.url] || '').match(IG);
    if (mm && idx[mm[1]] === undefined) idx[mm[1]] = i;
    for (var f in col) if (f !== 'implemented' && String(vals[i][col[f]] || '').trim() !== '') { lastData = i; break; }
  }
  // 1) Bestehende Zeilen: nur Kategorie, Status, Datum – Zelle für Zelle (Formeln & Häkchen bleiben)
  var updated = 0, groups = {};
  items.forEach(function (it) {
    var r = idx[it.key];
    if (r === undefined || !it.update) return;
    var touched = false;
    ['category', 'status', 'added'].forEach(function (f) {
      if (col[f] === undefined || it[f] === undefined || it[f] === '') return;
      if (String(vals[r][col[f]]) === String(it[f])) return;
      var key = f + '|' + it[f];
      (groups[key] = groups[key] || { value: it[f], cells: [] }).cells.push(colLetter_(col[f]) + (r + 1));
      touched = true;
    });
    if (touched) updated++;
  });
  Object.keys(groups).forEach(function (k) {
    var g = groups[k];
    for (var s = 0; s < g.cells.length; s += 500) sh.getRangeList(g.cells.slice(s, s + 500)).setValue(g.value);
  });
  // 2) Neue Zeilen an ihren festen Platz: Beitrag n steht in der Zeile n (+ Kopfzeile).
  //    Ist der Platz schon von einem anderen Reel belegt (Nummerierung weicht ab), kommt die Zeile ans Ende.
  var fresh = items.filter(function (it) { return idx[it.key] === undefined && it.row; });
  var seen = {};
  fresh = fresh.filter(function (it) { if (seen[it.key]) return false; seen[it.key] = 1; return true; });
  var placed = {}, tail = [];
  var free = function (t) { return t >= vals.length || String(vals[t][col.url] || '').trim() === ''; };
  fresh.forEach(function (it) {
    var t = it.nr > 0 ? headRow + it.nr : -1;
    if (t > headRow && !placed[t] && free(t)) placed[t] = it; else tail.push(it);
  });
  var next = lastData + 1;
  Object.keys(placed).forEach(function (t) { if (+t >= next) next = +t + 1; });
  tail.forEach(function (it) { while (placed[next] || !free(next)) next++; placed[next] = it; next++; });
  var rowsIdx = Object.keys(placed).map(Number).sort(function (a, b) { return a - b; });
  var runs = [];
  rowsIdx.forEach(function (t) {
    var last = runs[runs.length - 1];
    if (last && last.start + last.items.length === t) last.items.push(placed[t]); else runs.push({ start: t, items: [placed[t]] });
  });
  var cbCol = col.implemented, hasCb = false;
  if (cbCol !== undefined && headRow + 2 <= Math.max(lastRow, 1)) {
    var r0 = sh.getRange(headRow + 2, cbCol + 1).getDataValidation();
    hasCb = !!(r0 && r0.getCriteriaType() === SpreadsheetApp.DataValidationCriteria.CHECKBOX);
  }
  runs.forEach(function (run) {
    ORDER.forEach(function (f, k) {
      if (f === 'implemented' || col[f] === undefined) return;
      sh.getRange(run.start + 1, col[f] + 1, run.items.length, 1).setValues(run.items.map(function (it) { return [it.row[k]]; }));
    });
    if (hasCb) {
      var v = sh.getRange(run.start + 1, cbCol + 1).getDataValidation();
      if (!v) sh.getRange(run.start + 1, cbCol + 1, run.items.length, 1).insertCheckboxes();
    }
  });
  return { ok: true, sheet: sh.getName(), updated: updated, appended: fresh.length, atEnd: tail.length };
}
