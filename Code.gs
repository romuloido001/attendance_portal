// Paste into the Apps Script editor of the Google Sheet that receives your Google Form responses.
// Then run setup() once and approve the permissions.
const CFG = {
  EVENT_NAME: "Your Event Name",
  EVENT_DATE: "27 November 2026",
  ORGANIZER: "Your Organization",
  SIGNATORY: "Juan Dela Cruz, Program Director",
  CODE: "CHANGE-ME",            // must match the event code you tell attendees
  NAME_Q: "Full name",          // form question titles (must match exactly)
  EMAIL_Q: "Email",
  CODE_Q: "Event code"
};

function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("onFormSubmit").forSpreadsheet(SpreadsheetApp.getActive()).onFormSubmit().create();
}

function onFormSubmit(e) {
  const sh = e.range.getSheet(), row = e.range.getRow(), nv = e.namedValues;
  const name = String((nv[CFG.NAME_Q] || [""])[0]).trim();
  const email = String((nv[CFG.EMAIL_Q] || [""])[0]).trim().toLowerCase();
  const code = String((nv[CFG.CODE_Q] || [""])[0]).trim();
  const lastFormCol = e.range.getLastColumn();
  const idCol = lastFormCol + 1, statusCol = lastFormCol + 2;
  if (row === 2) { sh.getRange(1, idCol).setValue("Certificate ID"); sh.getRange(1, statusCol).setValue("Status"); }
  const status = s => sh.getRange(row, statusCol).setValue(s);

  if (code.toLowerCase() !== CFG.CODE.toLowerCase()) return status("Rejected: wrong code");
  if (!/^\S+@\S+\.\S+$/.test(email)) return status("Rejected: invalid email");
  const emailCol = sh.getRange(1, 1, 1, lastFormCol).getValues()[0].indexOf(CFG.EMAIL_Q) + 1;
  if (row > 2 && emailCol > 0) {
    const prev = sh.getRange(2, emailCol, row - 2, 1).getValues().flat().map(v => String(v).trim().toLowerCase());
    if (prev.indexOf(email) !== -1) return status("Duplicate: not sent");
  }
  const id = "CERT-" + Utilities.getUuid().slice(0, 8).toUpperCase();
  sh.getRange(row, idCol).setValue(id);
  try { sendCertificate(name, email, id); status("Sent " + new Date().toLocaleString()); }
  catch (err) { status("Error: " + err.message); }
}

function sendCertificate(name, email, id) {
  const pdf = Utilities.newBlob(certHtml(name, id), "text/html", "certificate.html")
    .getAs("application/pdf").setName("Certificate of Attendance - " + name + ".pdf");
  MailApp.sendEmail({
    to: email,
    subject: "Certificate of Attendance – " + CFG.EVENT_NAME,
    body: "Hello " + name + ",\n\nThank you for attending " + CFG.EVENT_NAME + " on " + CFG.EVENT_DATE +
          ".\nYour certificate of attendance is attached.\n\nCertificate ID: " + id + "\n\n" + CFG.SIGNATORY,
    attachments: [pdf]
  });
}

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function certHtml(name, id) {
  return '<html><body style="margin:0;font-family:Georgia,serif;text-align:center;color:#1f2430">' +
    '<div style="border:8px solid #1f4e79;padding:6px;margin:10px"><div style="border:2px solid #b8924a;padding:60px 30px">' +
    '<div style="font-size:14px;letter-spacing:2px">' + esc(CFG.ORGANIZER.toUpperCase()) + '</div>' +
    '<h1 style="font-size:38px;color:#1f4e79;margin:30px 0">Certificate of Attendance</h1>' +
    '<p style="font-size:16px">This is to certify that</p>' +
    '<p style="font-size:34px;font-style:italic;color:#b8924a;border-bottom:1px solid #1f2430;display:inline-block;padding:0 24px 6px;margin:14px 0">' + esc(name) + '</p>' +
    '<p style="font-size:16px">attended</p>' +
    '<p style="font-size:24px;font-weight:bold;margin:8px 0">' + esc(CFG.EVENT_NAME) + '</p>' +
    '<p style="font-size:16px">' + esc(CFG.EVENT_DATE) + '</p>' +
    '<p style="margin-top:70px;border-top:1px solid #1f2430;display:inline-block;padding-top:6px;font-size:14px">' + esc(CFG.SIGNATORY) + '</p>' +
    '<p style="font-size:11px;color:#6a7080;margin-top:30px">Certificate ID: ' + id + '</p>' +
    '</div></div></body></html>';
}
