/**
 * Attendance portal backend (Google Apps Script, bound to a Google Sheet).
 * 1. Open the Sheet > Extensions > Apps Script, paste this file.
 * 2. Run setup() once and approve permissions.
 * 3. Deploy > New deployment > Web app > Execute as: Me, Access: Anyone.
 * 4. Copy the /exec URL into API_URL in index.html.
 */
const PUBLIC_KEYS = ['eventName','date','venue','organizer','signatory','mode','certificates'];

function setup() {
  const ss = SpreadsheetApp.getActive();
  const make = (name, rows) => {
    let sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    return sh;
  };
  make('Settings', [
    ['eventName', 'Your Event Name'], ['date', '27 November 2026'], ['venue', 'Manila'],
    ['organizer', 'Organizer'], ['signatory', 'Name, Title'],
    ['mode', 'open'],          // open = walk-ins allowed, roster = roster only
    ['certificates', 'yes'],   // yes = available, no = not released yet
    ['adminPin', '1234']
  ]);
  make('Roster', [['Name', 'Email']]);
  make('Attendance', [['Timestamp', 'Name', 'Email', 'Certificate ID']]);
}

function sheet_(n) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(n);
  if (!sh) { setup(); sh = ss.getSheetByName(n); }  // create missing tabs automatically
  return sh;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function norm_(s) { return String(s || '').trim().toLowerCase(); }

function settings_() {
  const o = {};
  sheet_('Settings').getDataRange().getValues().forEach(r => { if (r[0]) o[String(r[0]).trim()] = String(r[1]).trim(); });
  return o;
}
function certId_(email, event) {
  const d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email + '|' + event);
  return 'CERT-' + d.slice(0, 4).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('').toUpperCase();
}
function attendance_() {
  return sheet_('Attendance').getDataRange().getValues().slice(1).filter(r => r[2]);
}

function doGet(e) {
  const s = settings_(), pub = {};
  PUBLIC_KEYS.forEach(k => pub[k] = s[k] || '');
  return out_({ ok: true, config: pub });
}

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'Bad request.' }); }
  const s = settings_();
  const email = norm_(p.email);

  if (p.action === 'checkin') {
    const name = String(p.name || '').trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) return out_({ ok: false, error: 'Enter your full name and a valid email address.' });
    if (s.mode === 'roster') {
      const onRoster = sheet_('Roster').getDataRange().getValues().slice(1).some(r => norm_(r[1]) === email);
      if (!onRoster) return out_({ ok: false, error: 'That email is not on the roster. Check the spelling or ask the organizer.' });
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const existing = attendance_().find(r => norm_(r[2]) === email);
      if (existing) return out_({ ok: true, status: 'already', name: existing[1] });
      sheet_('Attendance').appendRow([new Date(), name, email, certId_(email, s.eventName)]);
      return out_({ ok: true, status: 'new', name: name });
    } finally { lock.releaseLock(); }
  }

  if (p.action === 'cert') {
    if (s.certificates !== 'yes') return out_({ ok: false, error: 'Certificates are not released yet. Please check back after the event.' });
    const r = attendance_().find(r => norm_(r[2]) === email);
    if (!r) return out_({ ok: false, error: 'No check-in found for that email. Check in first, or confirm the spelling.' });
    return out_({ ok: true, record: { name: r[1], time: r[0], email: email, certId: r[3] } });
  }

  if (p.action === 'admin') {
    if (String(p.pin) !== s.adminPin) return out_({ ok: false, error: 'Incorrect PIN.' });
    const rows = attendance_().map(r => ({ time: r[0], name: r[1], email: r[2], certId: r[3] }));
    const rosterCount = sheet_('Roster').getLastRow() - 1;
    return out_({ ok: true, rows: rows, rosterCount: Math.max(0, rosterCount) });
  }

  return out_({ ok: false, error: 'Unknown action.' });
}
