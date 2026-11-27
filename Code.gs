// Google Apps Script: records attendance in the bound Sheet and emails a PDF certificate automatically.
const CFG = {
  EVENT_NAME: "Your Event Name",
  EVENT_DATE: "27 November 2026",
  ORGANIZER: "Your Organization",
  SIGNATORY: "Juan Dela Cruz, Program Director",
  CODE: "123"                     // event code attendees must enter
};

function doGet() {
  return out({name: CFG.EVENT_NAME, date: CFG.EVENT_DATE, org: CFG.ORGANIZER});
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const name = String(d.name || "").trim(), email = String(d.email || "").trim().toLowerCase();
    if (!name) throw new Error("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("Please enter a valid email.");
    if (String(d.code || "").trim().toLowerCase() !== CFG.CODE.toLowerCase()) throw new Error("That event code is not correct.");

    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      if (sh.getLastRow() === 0) sh.appendRow(["Timestamp", "Name", "Email", "Certificate ID"]);
      const emails = sh.getLastRow() > 1 ? sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues().flat().map(String) : [];
      if (emails.indexOf(email) !== -1) throw new Error("This email has already checked in. Check your inbox (and spam).");
      const id = "CERT-" + Utilities.getUuid().slice(0, 8).toUpperCase();
      sh.appendRow([new Date(), name, email, id]);
      sendCertificate(name, email, id);
    } finally { lock.releaseLock(); }
    return out({ok: true});
  } catch (err) {
    return out({ok: false, error: err.message});
  }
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

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
