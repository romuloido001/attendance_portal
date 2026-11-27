# Event Attendance Portal (GitHub Pages + Google Sheets)

Attendees check in on the website; check-ins are saved to your Google Sheet and certificates are generated in the browser.

## 1. Set up the Google Sheet backend
1. Create a new Google Sheet.
2. Go to **Extensions → Apps Script**, delete the sample code and paste in `Code.gs`.
3. Select the `setup` function and click **Run**. Approve the permissions. This creates three tabs: `Settings`, `Roster`, `Attendance`.
4. Click **Deploy → New deployment → Web app**. Set **Execute as: Me** and **Who has access: Anyone**, then **Deploy**.
5. Copy the **Web app URL** (ends in `/exec`).

## 2. Configure the site
1. Open `index.html` and paste the URL into `const API_URL = '';` near the top of the script.
2. Edit the `Settings` tab in your Sheet: event name, date, venue, organizer, signatory, `mode` (`open` or `roster`), `certificates` (`yes` or `no`) and `adminPin` (change it from 1234).
3. If using roster mode, fill the `Roster` tab (Name in column A, Email in column B).

## 3. Publish on GitHub Pages
1. Upload `index.html` and this README to a new repository (you don't need to upload `Code.gs`).
2. **Settings → Pages → Deploy from a branch → main / (root) → Save**.
3. Your portal is live at `https://<username>.github.io/<repo>/`.

## Notes
- If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the same URL updates.
- Set `certificates` to `no` until you want attendees to download certificates.
- The organizer PIN is checked on the server, but it is a simple PIN, so don't store sensitive data in the Sheet.
- Apps Script free accounts have daily quota limits. That's plenty for most events, but test with a few people before a large one.
