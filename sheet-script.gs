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
  try { return out_(write_(body.items || [])); }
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
  // 2) Neue Zeilen unten anhängen (Spalte für Spalte, „Im Kanal umgesetzt“ bleibt frei)
  var fresh = items.filter(function (it) { return idx[it.key] === undefined && it.row; });
  var seen = {};
  fresh = fresh.filter(function (it) { if (seen[it.key]) return false; seen[it.key] = 1; return true; });
  if (fresh.length) {
    var start = lastData + 2;
    ORDER.forEach(function (f, k) {
      if (f === 'implemented' || col[f] === undefined) return;
      sh.getRange(start, col[f] + 1, fresh.length, 1).setValues(fresh.map(function (it) { return [it.row[k]]; }));
    });
    if (col.implemented !== undefined && start > headRow + 2) {
      var rule = sh.getRange(start - 1, col.implemented + 1).getDataValidation();
      if (rule && rule.getCriteriaType() === SpreadsheetApp.DataValidationCriteria.CHECKBOX) {
        sh.getRange(start, col.implemented + 1, fresh.length, 1).insertCheckboxes();
      }
    }
  }
  return { ok: true, sheet: sh.getName(), updated: updated, appended: fresh.length };
}
