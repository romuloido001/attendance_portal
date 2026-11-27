# Attendance Portal (GitHub Pages + Google Sheet + automatic certificate email)

Files
- index.html : the portal page (already contains your web app URL). Upload to GitHub.
- Code.gs    : paste into Apps Script (Extensions > Apps Script from your Google Sheet). Do NOT upload to GitHub.

## Apps Script
1. Open your Google Sheet > Extensions > Apps Script. Delete everything, paste Code.gs, edit the CFG block (event name, date, organizer, signatory, code). Save.
2. Choose function doGet > Run, and approve the permissions (needed to send email).
3. Deploy > Manage deployments > pencil icon > Version: New version > Deploy.
   (Web app, Execute as: Me, Who has access: Anyone.)
4. Open your /exec URL in a browser. You should see JSON like {"name":"...","date":"..."}.

## GitHub Pages
1. Create a repository and upload index.html.
2. Settings > Pages > Deploy from a branch > main / (root).
3. Open https://<username>.github.io/<repo>/ and test with your own email.

If you create a NEW deployment, paste the new URL into API_URL in index.html.
