# Attendance Portal: GitHub Pages + Google Form + Google Sheet (auto certificate email)

No API or web app URL needed. The Google Form saves into your Google Sheet, and a script in that Sheet emails the certificate automatically.

## 1. Google Form
1. Create a Google Form with exactly three **Short answer** questions (all required):
   - `Full name`
   - `Email` (Settings: leave "Collect email addresses" off, use this question instead; add Response validation → Text → Email)
   - `Event code`
2. Responses tab → **Link to Sheets** → create a new Google Sheet.

## 2. Google Sheet script (sends the certificate)
1. In that Sheet: **Extensions → Apps Script**, paste `Code.gs`, and edit the `CFG` block (event name, date, organizer, signatory, event code).
2. Choose the function `setup` and click **Run** once. Approve the permissions. This creates the form-submit trigger.
3. Test by submitting the form yourself with the correct code. The Sheet gets "Certificate ID" and "Status" columns.

## 3. GitHub Pages
1. In the Form: **Send → Embed HTML (`<>`)**, copy the URL in `src="..."`.
2. Paste it into `FORM_URL` in `index.html`, and edit the `EVENT` block.
3. Create a GitHub repo, upload `index.html`, then **Settings → Pages → Deploy from a branch → main / (root)**.
4. Your portal: `https://<username>.github.io/<repo>/`.

## Notes
- The Sheet is your attendance record. Wrong codes and duplicates are marked in the Status column and get no certificate.
- Gmail limit: about 100 emails/day (free account), 1,500 (Google Workspace).
- Don't upload `Code.gs` to GitHub; keep it only in Apps Script.
- The PDF layout may need a quick check: send a test to yourself first.
