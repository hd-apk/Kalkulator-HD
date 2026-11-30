/* Kalkulator HD - pencadangan riwayat ke Google Drive. Tinggal copy-paste, tidak perlu diedit. */
function setup() { Logger.log(ss_().getUrl()); } // jalankan 1x untuk beri izin + membuat file data

function ss_() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('SS_ID');
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create('Kalkulator HD - Data');
  const r = ss.getActiveSheet().setName('Riwayat');
  r.getRange('A:G').setNumberFormat('@');
  r.appendRow(['diterima', 'hp', 'id', 'kalkulator', 'judul', 'waktu', 'ringkas']);
  p.setProperty('SS_ID', ss.getId());
  return ss;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet() { return out_({ ok: true, info: 'Kalkulator HD API aktif' }); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    if (d.act !== 'simpan') return out_({ ok: false });
    const R = ss_().getSheetByName('Riwayat');
    if (R.getLastRow() > 20000) return out_({ ok: false });
    const it = d.item || {}, dev = String(d.dev || '').slice(0, 20), id = String(it.id || '').slice(0, 30);
    const ada = R.getLastRow() > 1 && R.getRange(2, 2, R.getLastRow() - 1, 2).getValues().some(function (r) { return String(r[0]) === dev && String(r[1]) === id; });
    if (!ada) R.appendRow([new Date().toISOString(), dev, id, String(it.kalk || '').slice(0, 20), String(it.judul || '').slice(0, 60), String(it.waktu || '').slice(0, 16), String(it.ringkas || '').slice(0, 300)]);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
